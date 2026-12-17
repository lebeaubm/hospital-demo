from base64 import b64decode
from binascii import Error as Base64Error
from io import BytesIO
from pathlib import Path

from django.conf import settings
from django.http import FileResponse
from django.utils.decorators import method_decorator
from django.views.decorators.cache import never_cache
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from .permissions import IsStaffUser


@method_decorator(never_cache, name='dispatch')
class F2FTemplateDownloadView(APIView):
    permission_classes = [IsStaffUser]

    def get(self, request):
        try:
            encoded = Path(settings.F2F_TEMPLATE_BASE64_PATH).read_bytes().strip()
            template = b64decode(encoded, validate=True)
        except (OSError, Base64Error):
            template = b''

        if not template.startswith(b'%PDF-'):
            return Response(
                {'detail': 'The F2F template is temporarily unavailable.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        return FileResponse(
            BytesIO(template),
            as_attachment=True,
            filename='Home Health Services F2F Encounter Template.pdf',
            content_type='application/pdf',
        )
