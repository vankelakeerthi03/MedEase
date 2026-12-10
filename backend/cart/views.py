from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Cart, CartItem
from .serializers import CartSerializer
from medicines.models import Medicine


class CartView(generics.RetrieveAPIView):
    serializer_class = CartSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        cart, _ = Cart.objects.get_or_create(user=self.request.user)
        return cart


class AddToCartView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        medicine_id = request.data.get('medicine_id')

        try:
            quantity = int(request.data.get('quantity', 1))
            if quantity < 1:
                raise ValueError

            medicine = Medicine.objects.get(id=medicine_id)

            cart, _ = Cart.objects.get_or_create(user=request.user)

            item, created = CartItem.objects.get_or_create(
                cart=cart,
                medicine=medicine,
                defaults={'quantity': quantity}
            )

            if not created:
                item.quantity += quantity

            if item.quantity > medicine.stock:
                return Response(
                    {'error': 'Insufficient stock.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            item.save()

            return Response(
                CartSerializer(cart).data,
                status=status.HTTP_200_OK
            )

        except (Medicine.DoesNotExist, ValueError, TypeError):
            return Response(
                {'error': 'Invalid medicine or quantity.'},
                status=status.HTTP_400_BAD_REQUEST
            )


class UpdateCartItemView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, item_id):
        try:
            quantity = int(request.data.get('quantity'))
            if quantity < 1:
                raise ValueError

            cart = Cart.objects.get(user=request.user)
            item = CartItem.objects.select_related('medicine').get(
                id=item_id,
                cart=cart
            )

            if quantity > item.medicine.stock:
                return Response(
                    {'error': 'Insufficient stock.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            item.quantity = quantity
            item.save(update_fields=['quantity'])

            return Response(CartSerializer(cart).data)

        except (Cart.DoesNotExist, CartItem.DoesNotExist):
            return Response(
                {'error': 'Cart item not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        except (ValueError, TypeError):
            return Response(
                {'error': 'Enter a valid quantity.'},
                status=status.HTTP_400_BAD_REQUEST
            )


class RemoveCartItemView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, item_id):
        try:
            cart = Cart.objects.get(user=request.user)
            item = CartItem.objects.get(id=item_id, cart=cart)
            item.delete()

            return Response(
                CartSerializer(cart).data,
                status=status.HTTP_200_OK
            )

        except (Cart.DoesNotExist, CartItem.DoesNotExist):
            return Response(
                {'error': 'Cart item not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
