from rest_framework import serializers
from .models import Cart, CartItem
from medicines.serializers import MedicineSerializer


class CartItemSerializer(serializers.ModelSerializer):
    medicine = MedicineSerializer(read_only=True)

    class Meta:
        model = CartItem
        fields = ['id', 'medicine', 'quantity']


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)

    class Meta:
        model = Cart
        fields = ['id', 'items', 'created_at', 'updated_at']