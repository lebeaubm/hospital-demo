import os

from django.http import Http404
from rest_framework import serializers, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from .models import DemoReferral


SAMPLE_REFERRAL = {
    "patient_first_name": "Taylor",
    "patient_last_name": "Sample",
    "patient_dob": "1980-01-01",
    "patient_phone": "951-555-0100",
    "patient_zip": "92882",
    "contact_first_name": "Jordan",
    "contact_last_name": "Example",
    "organization": "Example Clinic",
    "contact_email": "referrals@example.invalid",
    "contact_phone": "951-555-0101",
    "reason": "Sample request for home health services."
}

class DemoReferralSerializer(serializers.Serializer):
    submission_id = serializers.UUIDField()
    service = serializers.ChoiceField(choices=["Skilled nursing","Physical, occupational, or speech therapy","Home health aide","Not sure"])
    coverage = serializers.ChoiceField(choices=["Medicare","Medi-Cal","Workers’ compensation","Private insurance","Private payment","CCS","Regional Center","Other","Not sure"])
    role = serializers.ChoiceField(choices=["Self","Family member or caregiver","Healthcare provider or office staff","Other"])


class DemoReferralThrottle(AnonRateThrottle):
    scope = "demo_referral"
    rate = "10/minute"


class DemoReferralCreateView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [DemoReferralThrottle]

    def initial(self, request, *args, **kwargs):
        if os.environ.get("RENDER_EXTERNAL_HOSTNAME") != "peaceloving-preview-api.onrender.com":
            raise Http404
        return super().initial(request, *args, **kwargs)

    def post(self, request):
        serializer = DemoReferralSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        submission = serializer.validated_data
        submission_id = submission.pop("submission_id")
        details = {**SAMPLE_REFERRAL, **submission}
        referral, created = DemoReferral.objects.get_or_create(
            id=submission_id,
            defaults={"details": details},
        )
        if referral.details != details:
            return Response(
                {"detail": "This submission ID has already been used."},
                status=status.HTTP_409_CONFLICT,
            )
        return Response(
            {"id": str(referral.pk)},
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )
