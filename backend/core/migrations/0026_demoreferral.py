from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("core", "0025_owner_role_and_staff_assignments")]

    operations = [
        migrations.CreateModel(
            name="DemoReferral",
            fields=[
                ("id", models.UUIDField(editable=False, primary_key=True, serialize=False)),
                ("details", models.JSONField()),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
        ),
    ]
