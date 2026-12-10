from rest_framework import serializers
from .models import Medicine, Review


class MedicineSerializer(serializers.ModelSerializer):
    class Meta:
        model = Medicine
        fields = '__all__'
        read_only_fields = [
            'id',
            'pharmacy',
            'rating',
            'total_reviews',
            'created_at',
        ]

    def validate(self, attrs):
        stock = attrs.get(
            'stock',
            self.instance.stock if self.instance else 0
        )
        attrs['availability'] = 'In Stock' if stock > 0 else 'Out of Stock'
        return attrs


class ReviewSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(
        source='user.username',
        read_only=True
    )

    class Meta:
        model = Review
        fields = [
            'id', 'medicine', 'customer_name',
            'rating', 'comment', 'created_at'
        ]
        read_only_fields = ['id', 'medicine', 'customer_name', 'created_at']

    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError(
                'Rating must be between 1 and 5.'
            )
        return value
