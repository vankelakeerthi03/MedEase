from django.urls import path
from .views import (
    MyMedicinesView,
    AddMedicineView,
    UpdateMedicineView,
    DeleteMedicineView,
    PharmacyOrdersView,
    UpdatePharmacyOrderStatusView,
    PharmacyDashboardView,
)

urlpatterns = [
    path('dashboard/', PharmacyDashboardView.as_view(), name='pharmacy-dashboard'),
    path('medicines/', MyMedicinesView.as_view(), name='my-medicines'),
    path('medicines/add/', AddMedicineView.as_view(), name='add-medicine'),
    path('medicines/<int:pk>/update/', UpdateMedicineView.as_view(), name='update-medicine'),
    path('medicines/<int:pk>/delete/', DeleteMedicineView.as_view(), name='delete-medicine'),
    path('orders/', PharmacyOrdersView.as_view(), name='pharmacy-orders'),
    path('orders/<int:pk>/status/', UpdatePharmacyOrderStatusView.as_view(), name='pharmacy-order-status'),
]