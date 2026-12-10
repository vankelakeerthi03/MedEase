from django.urls import path
from .views import (
    MedicineListView,
    MedicineDetailView,
    BulkMedicineUploadView,
    MedicineReviewListCreateView
)

urlpatterns = [
    path('<int:medicine_id>/reviews/', MedicineReviewListCreateView.as_view(), name='medicine-reviews'),

    path('', MedicineListView.as_view(), name='medicine-list'),

    path(
        '<int:pk>/',
        MedicineDetailView.as_view(),
        name='medicine-detail'
    ),

    path(
        'bulk-upload/',
        BulkMedicineUploadView.as_view(),
        name='bulk-medicine-upload'
    ),
]