from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("core", "0025_owner_role_and_staff_assignments")]
    operations = [
        migrations.CreateModel(
            name="OfficeCallback",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("contact_name", models.CharField(max_length=100)),
                ("practice", models.CharField(max_length=120)),
                ("work_phone", models.CharField(blank=True, max_length=30)),
                ("work_email", models.EmailField(blank=True, max_length=254)),
                ("callback_time", models.CharField(blank=True, max_length=12)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
        ),
    ]
