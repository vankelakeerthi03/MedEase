
from django.db import migrations, models


def update_medicine_categories(apps, schema_editor):
    Medicine = apps.get_model('medicines', 'Medicine')

    Medicine.objects.filter(title='Paracetamol').update(
        category='Pain Relief'
    )
    Medicine.objects.filter(title='Vitamin C').update(
        category='Vitamins'
    )


def reverse_medicine_categories(apps, schema_editor):
    Medicine = apps.get_model('medicines', 'Medicine')
    Medicine.objects.filter(
        category__in=['Pain Relief', 'Vitamins']
    ).update(category='Tablet')


class Migration(migrations.Migration):

    dependencies = [
        ('medicines', '0002_alter_medicine_image'),
    ]

    operations = [
        migrations.RenameField(
            model_name='medicine',
            old_name='requires_prescription',
            new_name='is_prescription',
        ),
        migrations.RenameField(
            model_name='medicine',
            old_name='name',
            new_name='title',
        ),
        migrations.AddField(
            model_name='medicine',
            name='availability',
            field=models.CharField(
                choices=[
                    ('In Stock', 'In Stock'),
                    ('Out of Stock', 'Out of Stock'),
                ],
                default='In Stock',
                max_length=20,
            ),
        ),
        migrations.AddField(
            model_name='medicine',
            name='imageUrl',
            field=models.URLField(blank=True, default=''),
        ),
        migrations.AddField(
            model_name='medicine',
            name='manufacturer',
            field=models.CharField(
                blank=True, default='', max_length=200
            ),
        ),
        migrations.AddField(
            model_name='medicine',
            name='rating',
            field=models.DecimalField(
                decimal_places=1, default=0, max_digits=2
            ),
        ),
        migrations.AddField(
            model_name='medicine',
            name='total_reviews',
            field=models.PositiveIntegerField(default=0),
        ),
        migrations.RunPython(
            update_medicine_categories,
            reverse_medicine_categories,
        ),
        migrations.AlterField(
            model_name='medicine',
            name='category',
            field=models.CharField(
                choices=[
                    ('Pain Relief', 'Pain Relief'),
                    ('Vitamins', 'Vitamins'),
                    ('Cold & Cough', 'Cold & Cough'),
                    ('Skin Care', 'Skin Care'),
                    ('Baby Care', 'Baby Care'),
                ],
                max_length=50,
            ),
        ),
    ]
