
from django.db import models
from django.contrib.auth.models import User


class Medicine(models.Model):
    CATEGORY_CHOICES = [
        ('Pain Relief', 'Pain Relief'),
        ('Vitamins', 'Vitamins & Supplements'),
        ('Cold & Cough', 'Cold & Cough'),
        ('Skin Care', 'Skin Care'),
        ('Baby Care', 'Baby Care'),
        ('Tablets', 'Tablets'),
        ('Capsules', 'Capsules'),
        ('Syrups', 'Syrups'),
        ('Injections', 'Injections'),
        ('IV Fluids', 'IV Fluids & Glucose'),
        ('Eye & Ear Drops', 'Eye & Ear Drops'),
        ('Ointments', 'Ointments & Creams'),
        ('Medical Equipment', 'Medical Equipment'),
        ('Surgical Supplies', 'Surgical Supplies'),
        ('Hospital Essentials', 'Hospital Essentials'),
        ('Other Healthcare', 'Other Healthcare'),
    ]

    AVAILABILITY_CHOICES = [
        ('In Stock', 'In Stock'),
        ('Out of Stock', 'Out of Stock'),
    ]

    title = models.CharField(max_length=200)
    manufacturer = models.CharField(max_length=200, blank=True, default='')
    description = models.TextField()
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    stock = models.PositiveIntegerField(default=0)
    availability = models.CharField(
        max_length=20,
        choices=AVAILABILITY_CHOICES,
        default='In Stock'
    )
    pack_size = models.CharField(max_length=100)
    composition = models.TextField()
    is_prescription = models.BooleanField(default=False)
    imageUrl = models.URLField(blank=True, default='')
    image = models.ImageField(upload_to='medicines/', blank=True, null=True)
    rating = models.DecimalField(max_digits=2, decimal_places=1, default=0)
    total_reviews = models.PositiveIntegerField(default=0)
    pharmacy = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='medicines'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class Review(models.Model):
    medicine = models.ForeignKey(
        Medicine,
        on_delete=models.CASCADE,
        related_name='reviews'
    )
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='medicine_reviews'
    )
    rating = models.PositiveSmallIntegerField()
    comment = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('medicine', 'user')
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.medicine.title} ({self.rating}/5)"
