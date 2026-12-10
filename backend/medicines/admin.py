
from django.contrib import admin
from .models import Medicine


@admin.register(Medicine)
class MedicineAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'manufacturer',
        'category',
        'price',
        'availability',
        'is_prescription',
    )

    search_fields = ('title', 'manufacturer', 'category')
    list_filter = ('category', 'availability', 'is_prescription')

    fields = (
        'title',
        'manufacturer',
        'description',
        'category',
        'price',
        'availability',
        'stock',
        'pack_size',
        'composition',
        'is_prescription',
        'imageUrl',
        'image',
        'rating',
        'total_reviews',
        'pharmacy',
    )
