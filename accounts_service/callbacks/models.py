from django.db import models


class OfficeCallback(models.Model):
    class Message(models.TextChoices):
        REFERRAL_PROCESS = "referral_process", "Please call me about the referral process."
        SERVICE_AREA = "service_area", "Please call me about service areas."
        OFFICE_QUESTION = "office_question", "I have a general question for the intake office."

    email = models.EmailField("Office email")
    phone = models.CharField("Office phone number", max_length=25)
    message = models.CharField("Short message", max_length=24, choices=Message.choices)
    submitted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-submitted_at", "-pk")
