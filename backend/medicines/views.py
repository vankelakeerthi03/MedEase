from django.shortcuts import get_object_or_404

import csv
from decimal import Decimal, InvalidOperation

from django.core.exceptions import ValidationError
from django.db import transaction
from django.db.models import Avg, Count
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.pagination import PageNumberPagination

from .models import Medicine, Review
from .serializers import MedicineSerializer, ReviewSerializer
from pharmacy.permissions import IsPharmacyUser


class MedicinePagination(PageNumberPagination):
    page_size = 5
    page_size_query_param = 'page_size'
    max_page_size = 100


class MedicineListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = MedicineSerializer
    pagination_class = MedicinePagination

    filterset_fields = ['category', 'manufacturer', 'rating', 'is_prescription']
    search_fields = ['title', 'manufacturer']
    ordering_fields = ['title', 'price', 'manufacturer', 'rating']
    ordering = ['id']

    def get_queryset(self):
        medicines = Medicine.objects.all()

        if not self.request.user.is_authenticated:
            medicines = medicines.filter(is_prescription=False)

        return medicines


class MedicineDetailView(generics.RetrieveAPIView):
    serializer_class = MedicineSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        medicines = Medicine.objects.all()

        if not self.request.user.is_authenticated:
            medicines = medicines.filter(is_prescription=False)

        return medicines


class BulkMedicineUploadView(APIView):
    permission_classes = [IsAuthenticated, IsPharmacyUser]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        uploaded_file = request.FILES.get('file')

        if not uploaded_file:
            return Response(
                {'error': 'Please upload a CSV file.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not uploaded_file.name.lower().endswith('.csv'):
            return Response(
                {'error': 'Only CSV files are supported.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            decoded_file = uploaded_file.read().decode('utf-8-sig')
            reader = csv.DictReader(decoded_file.splitlines())

            required_fields = {
                'title', 'description', 'category', 'price',
                'stock', 'pack_size', 'composition',
                'is_prescription'
            }

            if not reader.fieldnames or not required_fields.issubset(
                set(reader.fieldnames)
            ):
                return Response(
                    {'error': 'CSV is missing required columns.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            created_count = 0
            errors = []

            with transaction.atomic():
                for row_number, row in enumerate(reader, start=2):
                    try:
                        prescription_value = (
                            row['is_prescription'].strip().lower()
                        )

                        if prescription_value not in ['true', 'false']:
                            raise ValueError(
                                'is_prescription must be true or false'
                            )

                        medicine = Medicine(
                            title=row['title'].strip(),
                            manufacturer=row.get('manufacturer', '').strip(),
                            description=row['description'].strip(),
                            category=row['category'].strip(),
                            price=Decimal(row['price'].strip()),
                            stock=int(row['stock'].strip()),
                            availability=(
                                'In Stock'
                                if int(row['stock'].strip()) > 0
                                else 'Out of Stock'
                            ),
                            pack_size=row['pack_size'].strip(),
                            composition=row['composition'].strip(),
                            is_prescription=(
                                prescription_value == 'true'
                            ),
                            imageUrl=row.get('imageUrl', '').strip(),
                            pharmacy=request.user
                        )

                        medicine.full_clean()
                        medicine.save()

                        image = request.FILES.get(
                            f"image_{row_number}"
                        )

                        if image:
                            medicine.image = image
                            medicine.save(update_fields=['image'])

                        created_count += 1

                    except (
                        ValueError,
                        InvalidOperation,
                        KeyError,
                        TypeError,
                        ValidationError
                    ) as error:
                        errors.append({
                            'row': row_number,
                            'error': str(error)
                        })

            return Response({
                'created_count': created_count,
                'errors': errors
            })

        except UnicodeDecodeError:
            return Response(
                {'error': 'Please upload a UTF-8 CSV file.'},
                status=status.HTTP_400_BAD_REQUEST
            )


class MedicineReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [AllowAny]

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAuthenticated()]
        return [AllowAny()]

    def get_medicine(self):
        return get_object_or_404(
            Medicine,
            pk=self.kwargs['medicine_id']
        )

    def get_queryset(self):
        return Review.objects.filter(
            medicine_id=self.kwargs['medicine_id']
        ).select_related('user').order_by('-created_at')

    def perform_create(self, serializer):
        user = self.request.user

        if not hasattr(user, 'profile') or user.profile.user_type != 'customer':
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('Only customer accounts can submit reviews.')

        medicine = self.get_medicine()

        serializer.save(medicine=medicine, user=user)

        summary = Review.objects.filter(medicine=medicine).aggregate(
            average=Avg('rating'),
            total=Count('id')
        )

        medicine.rating = round(summary['average'] or 0, 1)
        medicine.total_reviews = summary['total']
        medicine.save(update_fields=['rating', 'total_reviews'])
