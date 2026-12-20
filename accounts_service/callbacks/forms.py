import re

from django import forms

from .models import OfficeCallback


class OfficeCallbackForm(forms.ModelForm):
    class Meta:
        model = OfficeCallback
        fields = ("email", "phone", "message")
        widgets = {
            "email": forms.EmailInput(attrs={"autocomplete": "section-office work email"}),
            "phone": forms.TextInput(attrs={"type": "tel", "autocomplete": "section-office work tel"}),
        }

    def clean_phone(self):
        phone = self.cleaned_data["phone"]
        digits = re.sub(r"[^0-9]", "", phone)
        if not re.fullmatch(r"\+?[0-9(). -]+", phone) or not 7 <= len(digits) <= 15:
            raise forms.ValidationError("Enter a valid office phone number.")
        return phone
