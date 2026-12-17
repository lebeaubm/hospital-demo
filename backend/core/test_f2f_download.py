from base64 import b64encode
from pathlib import Path
from tempfile import TemporaryDirectory

from django.contrib.auth import get_user_model
from django.test import override_settings
from django.urls import reverse
from rest_framework.test import APITestCase


class F2FTemplateDownloadTests(APITestCase):
    def setUp(self):
        self.url = reverse('f2f_template_download')
        self.pdf = b'%PDF-1.4\nTest blank F2F template\n%%EOF'
        folder = self.enterContext(TemporaryDirectory())
        self.path = Path(folder) / 'f2f-test.pdf.b64'
        self.path.write_bytes(b64encode(self.pdf))
        self.enterContext(override_settings(F2F_TEMPLATE_BASE64_PATH=self.path))

    def sign_in(self, role):
        user, _ = get_user_model().objects.get_or_create(
            email=f'f2f-test-{role.lower()}@example.invalid', defaults={'role': role},
        )
        self.client.force_authenticate(user=user)

    def test_guest_cannot_download(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 401)

    def test_patient_cannot_download(self):
        self.sign_in('PATIENT')
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 403)

    def test_staff_portal_roles_can_download_exact_pdf(self):
        for role in ['STAFF', 'OWNER', 'ADMIN']:
            with self.subTest(role=role):
                self.sign_in(role)
                response = self.client.get(self.url)
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response['Content-Type'], 'application/pdf')
                self.assertIn('attachment;', response['Content-Disposition'])
                self.assertIn('private', response['Cache-Control'])
                self.assertIn('no-store', response['Cache-Control'])
                self.assertEqual(b''.join(response.streaming_content), self.pdf)

    def test_unavailable_template_fails_without_exposing_paths(self):
        self.sign_in('STAFF')
        for content in [None, b'not a base64 file', b64encode(b'not a PDF')]:
            with self.subTest(content=content):
                if content is None:
                    self.path.unlink(missing_ok=True)
                else:
                    self.path.write_bytes(content)
                response = self.client.get(self.url)
                self.assertEqual(response.status_code, 503)
                self.assertEqual(response.json(), {'detail': 'The F2F template is temporarily unavailable.'})
