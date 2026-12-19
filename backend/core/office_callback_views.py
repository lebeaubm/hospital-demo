from django.utils.decorators import method_decorator
from django.views.decorators.cache import never_cache
from rest_framework import generics, serializers
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, BasePermission
from rest_framework.throttling import AnonRateThrottle

from .models import OfficeCallback, User


class OfficeCallbackCreateSerializer(serializers.ModelSerializer):
    work_phone = serializers.RegexField(r"^[+0-9() .xX-]{7,30}$", required=False, allow_blank=True)
    callback_time = serializers.ChoiceField(
        choices=("Morning", "Afternoon"), required=False, allow_blank=True
    )

    class Meta:
        model = OfficeCallback
        fields = ("contact_name", "practice", "work_phone", "work_email", "callback_time")

    def validate(self, attrs):
        phone = attrs.get("work_phone", "")
        if phone and sum(character.isdigit() for character in phone) < 7:
            raise serializers.ValidationError({"work_phone": "Enter a valid work phone number."})
        if not phone and not attrs.get("work_email"):
            raise serializers.ValidationError("Enter a work phone number or work email.")
        return attrs


class OfficeCallbackThrottle(AnonRateThrottle):
    scope = "office_callback"
    rate = "10/hour"


@method_decorator(never_cache, name="dispatch")
class OfficeCallbackCreateView(generics.CreateAPIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [OfficeCallbackThrottle]
    serializer_class = OfficeCallbackCreateSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response({"detail": "Callback request received."}, status=201)


class CanViewOfficeCallbacks(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in (
            User.Role.STAFF, User.Role.OWNER, User.Role.ADMIN
        )


class OfficeCallbackListSerializer(serializers.ModelSerializer):
    class Meta:
        model = OfficeCallback
        fields = (
            "id", "contact_name", "practice", "work_phone", "work_email", "callback_time", "created_at",
        )


class OfficeCallbackPagination(PageNumberPagination):
    page_size = 20


@method_decorator(never_cache, name="dispatch")
class StaffOfficeCallbackListView(generics.ListAPIView):
    permission_classes = [CanViewOfficeCallbacks]
    serializer_class = OfficeCallbackListSerializer
    pagination_class = OfficeCallbackPagination
    queryset = OfficeCallback.objects.order_by("-created_at", "-pk")
