from datetime import timedelta
from django.db import transaction
from django.db.models import Count, Sum, F, ExpressionWrapper, DecimalField
from django.db.models.functions import TruncDate
from django.utils import timezone
from rest_framework import generics
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from medicines.models import Medicine
from medicines.serializers import MedicineSerializer

from orders.models import OrderItem
from orders.serializers import OrderItemSerializer

from .permissions import IsPharmacyUser


class MyMedicinesView(generics.ListAPIView):
    serializer_class = MedicineSerializer
    permission_classes = [IsAuthenticated, IsPharmacyUser]

    def get_queryset(self):
        return Medicine.objects.filter(
            pharmacy=self.request.user
        )


class AddMedicineView(generics.CreateAPIView):
    serializer_class = MedicineSerializer
    permission_classes = [IsAuthenticated, IsPharmacyUser]

    def perform_create(self, serializer):
        serializer.save(pharmacy=self.request.user)


class UpdateMedicineView(generics.UpdateAPIView):
    serializer_class = MedicineSerializer
    permission_classes = [IsAuthenticated, IsPharmacyUser]

    def get_queryset(self):
        return Medicine.objects.filter(
            pharmacy=self.request.user
        )


class DeleteMedicineView(generics.DestroyAPIView):
    permission_classes = [IsAuthenticated, IsPharmacyUser]

    def get_queryset(self):
        return Medicine.objects.filter(
            pharmacy=self.request.user
        )


class PharmacyOrdersView(generics.ListAPIView):
    serializer_class = OrderItemSerializer
    permission_classes = [IsAuthenticated, IsPharmacyUser]

    def get_queryset(self):
        return OrderItem.objects.filter(
            pharmacy=self.request.user
        ).select_related('order', 'medicine')

class UpdatePharmacyOrderStatusView(generics.UpdateAPIView):
    permission_classes = [IsAuthenticated, IsPharmacyUser]
    http_method_names = ['patch', 'options']

    def get_queryset(self):
        return OrderItem.objects.filter(
            pharmacy=self.request.user
        ).select_related('order', 'medicine')

    @transaction.atomic
    def patch(self, request, *args, **kwargs):
        item = self.get_object()
        new_status = request.data.get('status')
        allowed_statuses = ['placed', 'shipped', 'delivered', 'cancelled']

        if new_status not in allowed_statuses:
            return Response(
                {'error': 'Invalid order item status.'},
                status=400
            )

        valid_transitions = {
            'placed': {'shipped', 'cancelled'},
            'shipped': {'delivered'},
            'delivered': set(),
            'cancelled': set(),
        }

        if new_status not in valid_transitions.get(item.status, set()):
            return Response(
                {'error': f'Cannot change status from {item.status} to {new_status}.'},
                status=400
            )

        if new_status == 'cancelled' and item.status != 'cancelled':
            if item.status != 'placed':
                return Response({'error': 'Only placed items can be cancelled.'}, status=400)

            if item.medicine_id:
                medicine = Medicine.objects.select_for_update().get(id=item.medicine_id)
                medicine.stock += item.quantity
                medicine.availability = 'In Stock'
                medicine.save(update_fields=['stock', 'availability'])

        item.status = new_status
        item.save(update_fields=['status'])

        order = item.order
        item_statuses = list(
            order.items.values_list('status', flat=True)
        )

        active_statuses = [
            item_status for item_status in item_statuses
            if item_status != 'cancelled'
        ]

        if not active_statuses:
            order.status = 'cancelled'
        elif all(item_status == 'delivered' for item_status in active_statuses):
            order.status = 'delivered'
            if order.payment_method == 'COD':
                order.is_paid = True
        elif 'placed' in active_statuses:
            order.status = 'placed'
        elif 'shipped' in active_statuses:
            order.status = 'shipped'
        else:
            order.status = 'placed'

        order.save(update_fields=['status', 'is_paid'])

        return Response({
            'message': 'Order item status updated successfully.',
            'item': OrderItemSerializer(item).data,
            'order_status': order.status,
            'is_paid': order.is_paid
        })


class PharmacyDashboardView(APIView):
    permission_classes = [IsAuthenticated, IsPharmacyUser]

    def get(self, request):
        user = request.user
        items = OrderItem.objects.filter(pharmacy=user).select_related('order', 'medicine')

        total_orders = items.values('order_id').distinct().count()
        total_sales = items.filter(status='delivered').aggregate(
            total=Sum(ExpressionWrapper(F('price') * F('quantity'), output_field=DecimalField(max_digits=12, decimal_places=2)))
        )['total'] or 0

        today = timezone.localdate()
        start_date = today - timedelta(days=6)

        daily_rows = items.filter(
            order__created_at__date__gte=start_date,
            order__created_at__date__lte=today
        ).annotate(
            day=TruncDate('order__created_at')
        ).values('day').annotate(
            sales=Sum(ExpressionWrapper(F('price') * F('quantity'), output_field=DecimalField(max_digits=12, decimal_places=2))),
            orders=Count('order_id', distinct=True)
        ).order_by('day')

        daily_map = {
            row['day']: {
                'sales': row['sales'] or 0,
                'orders': row['orders']
            }
            for row in daily_rows
        }

        last_seven_days = []
        for offset in range(7):
            day = start_date + timedelta(days=offset)
            values = daily_map.get(day, {'sales': 0, 'orders': 0})
            last_seven_days.append({
                'date': day.isoformat(),
                'sales': values['sales'],
                'orders': values['orders']
            })

        top_medicines = items.annotate(
            line_revenue=ExpressionWrapper(
                F('price') * F('quantity'),
                output_field=DecimalField(max_digits=12, decimal_places=2)
            )
        ).values('medicine_title').annotate(
            quantity=Sum('quantity'),
            revenue=Sum('line_revenue')
        ).order_by('-quantity')[:5]

        status_counts = {
            row['status']: row['count']
            for row in items.values('status').annotate(count=Count('id'))
        }

        still_to_ship = items.filter(status__in=['placed', 'shipped']).order_by(
            'order__created_at'
        )[:10]

        return Response({
            'total_medicines': Medicine.objects.filter(pharmacy=user).count(),
            'total_orders': total_orders,
            'total_sales': total_sales,
            'pending_items': items.filter(status='placed').count(),
            'last_seven_days': last_seven_days,
            'top_medicines': list(top_medicines),
            'items_by_status': {
                status: status_counts.get(status, 0)
                for status in ['placed', 'shipped', 'delivered', 'cancelled']
            },
            'still_to_ship': OrderItemSerializer(still_to_ship, many=True).data
        })
