
from django.db import models
from django.contrib.auth.models import User
from medicines.models import Medicine


class Order(models.Model):
    STATUS_CHOICES = [
        ('placed', 'Placed'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]

    PAYMENT_CHOICES = [
        ('COD', 'Cash on Delivery'),
        ('UPI', 'UPI Dummy Payment'),
        ('CARD', 'Debit/Credit Card Dummy Payment'),
        ('NETBANKING', 'Net Banking Dummy Payment'),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='orders'
    )
    order_number = models.CharField(max_length=30, unique=True)
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='placed'
    )
    payment_method = models.CharField(
        max_length=10,
        choices=PAYMENT_CHOICES
    )
    is_paid = models.BooleanField(default=False)
    doctor_name = models.CharField(max_length=150, blank=True)
    address = models.JSONField(default=dict)
    total_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.order_number


class OrderItem(models.Model):
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='items'
    )
    medicine = models.ForeignKey(
        Medicine,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    pharmacy = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='sold_order_items'
    )

    medicine_title = models.CharField(max_length=200)
    manufacturer = models.CharField(max_length=200)
    pack_size = models.CharField(max_length=100)
    image_url = models.TextField(blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    quantity = models.PositiveIntegerField(default=1)

    status = models.CharField(
        max_length=20,
        choices=Order.STATUS_CHOICES,
        default='placed'
    )

    def __str__(self):
        return f"{self.medicine_title} x {self.quantity}"
