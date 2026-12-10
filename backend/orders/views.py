import uuid
from decimal import Decimal, ROUND_HALF_UP

from django.db import transaction
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from cart.models import Cart, CartItem
from medicines.models import Medicine
from .models import Order, OrderItem
from .serializers import OrderSerializer


class OrderListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(
            user=self.request.user
        ).prefetch_related('items').order_by('-created_at')


class CheckoutView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        payment_method = request.data.get('payment_method')
        doctor_name = str(request.data.get('doctor_name') or '').strip()
        address = request.data.get('address')
        payment_success = request.data.get('payment_success')

        allowed_methods = ['COD', 'UPI', 'CARD', 'NETBANKING']

        if payment_method not in allowed_methods:
            return Response(
                {'error': 'Invalid payment method.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if payment_method != 'COD' and payment_success is not True:
            return Response(
                {
                    'payment_status': 'failed',
                    'retry_allowed': True,
                    'message': 'Dummy payment failed. Please retry.'
                },
                status=status.HTTP_402_PAYMENT_REQUIRED
            )

        if not isinstance(address, dict) or not address:
            return Response(
                {'error': 'Valid delivery address is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        cart = Cart.objects.filter(user=request.user).first()

        if not cart:
            return Response(
                {'error': 'Your cart is empty.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        cart_items = list(
            CartItem.objects.select_related('medicine').filter(cart=cart)
        )

        if not cart_items:
            return Response(
                {'error': 'Your cart is empty.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        total_amount = Decimal('0.00')

        for item in cart_items:
            medicine = Medicine.objects.select_for_update().get(
                id=item.medicine_id
            )

            if item.quantity > medicine.stock:
                return Response(
                    {'error': f'Insufficient stock for {medicine.title}.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if medicine.is_prescription and not doctor_name:
                return Response(
                    {
                        'error': (
                            f'Doctor name is required for '
                            f'{medicine.title}.'
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            discounted_price = (
                medicine.price * Decimal('0.90')
            ).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
            total_amount += discounted_price * item.quantity

        order = Order.objects.create(
            user=request.user,
            order_number=f"MED-{uuid.uuid4().hex[:12].upper()}",
            payment_method=payment_method,
            is_paid=(payment_method in ['UPI', 'CARD', 'NETBANKING']),
            doctor_name=doctor_name,
            address=address,
            total_amount=total_amount
        )

        for item in cart_items:
            medicine = Medicine.objects.get(id=item.medicine_id)

            OrderItem.objects.create(
                order=order,
                medicine=medicine,
                pharmacy=medicine.pharmacy,
                medicine_title=medicine.title,
                manufacturer=medicine.manufacturer,
                pack_size=medicine.pack_size,
                image_url=medicine.imageUrl,
                price=(
                    medicine.price * Decimal('0.90')
                ).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP),
                quantity=item.quantity
            )

            medicine.stock -= item.quantity

            if medicine.stock == 0:
                medicine.availability = 'Out of Stock'

            medicine.save(update_fields=['stock', 'availability'])

        CartItem.objects.filter(cart=cart).delete()

        return Response(
            {
                'payment_status': (
                    'not_required' if payment_method == 'COD' else 'success'
                ),
                'message': 'Order placed successfully.',
                'order': OrderSerializer(order).data
            },
            status=status.HTTP_201_CREATED
        )


class OrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(
            user=self.request.user
        ).prefetch_related('items')


class CancelOrderView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request, pk):
        order = Order.objects.select_for_update().filter(
            id=pk, user=request.user
        ).first()

        if not order:
            return Response(
                {'error': 'Order not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        items = list(
            order.items.select_related('medicine').all()
        )

        if order.status != 'placed' or not items or any(
            item.status != 'placed' for item in items
        ):
            return Response(
                {'error': 'Only placed orders can be cancelled.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        for item in items:
            if item.medicine_id:
                medicine = Medicine.objects.select_for_update().get(
                    id=item.medicine_id
                )
                medicine.stock += item.quantity
                medicine.availability = 'In Stock'
                medicine.save(update_fields=['stock', 'availability'])

            item.status = 'cancelled'
            item.save(update_fields=['status'])

        order.status = 'cancelled'
        order.save(update_fields=['status'])

        return Response({
            'message': 'Order cancelled successfully.',
            'order': OrderSerializer(order).data
        })
