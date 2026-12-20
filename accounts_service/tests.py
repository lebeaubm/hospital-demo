from base64 import b64encode
from pathlib import Path
from tempfile import TemporaryDirectory

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.test import Client, TestCase, override_settings
from django.urls import reverse
from callbacks.models import OfficeCallback


class AccountTests(TestCase):
    def setUp(self):
        cache.clear()
        build = self.enterContext(TemporaryDirectory())
        Path(build, "index.html").write_text(
            "<html><body><div id='root'></div></body></html>", encoding="utf-8",
        )
        self.enterContext(override_settings(PUBLIC_BUILD=Path(build)))
        self.members = get_user_model().objects
        self.staff = self.members.create_user("office-test", password="Magenta!Bridge!441", is_staff=True)

    def test_public_registration_cannot_grant_staff_access(self):
        response = self.client.post(reverse("signup"), {
            "username": "sample-member",
            "password1": "Purple!Mountain!911",
            "password2": "Purple!Mountain!911",
            "is_staff": "true",
        })
        self.assertRedirects(response, reverse("public_home"), fetch_redirect_response=False)
        self.assertFalse(self.members.get(username="sample-member").is_staff)
        self.assertNotContains(self.client.get(reverse("account")), "Download the blank F2F template")
        self.assertEqual(self.client.get(reverse("doctors")).status_code, 403)
        self.assertEqual(self.client.get(reverse("account_session")).json(), {"signedIn": True, "canAccessDoctors": False})
        self.assertEqual(self.client.get(reverse("f2f")).status_code, 403)

    def test_download_redirects_guest_and_returns_pdf_to_staff(self):
        response = self.client.get(reverse("f2f"))
        self.assertRedirects(response, "/login/?next=/doctors/f2f/")
        self.assertTrue(self.client.login(username="office-test", password="Magenta!Bridge!441"))
        self.assertEqual(self.client.get(reverse("account_session")).json(), {"signedIn": True, "canAccessDoctors": True})
        pdf = b"%PDF-1.4\nBlank F2F test fixture\n%%EOF"
        with TemporaryDirectory() as folder:
            path = Path(folder, "f2f.b64")
            path.write_bytes(b64encode(pdf))
            Path(folder, "index.html").write_text("<div id='root'></div>", encoding="utf-8")
            with override_settings(F2F_TEMPLATE_BASE64_PATH=path, PUBLIC_BUILD=Path(folder)):
                doctors = self.client.get(reverse("doctors"))
                self.assertContains(doctors, "<div id='root'></div>")
                self.assertIn("no-store", doctors.headers["Cache-Control"])
                response = self.client.get(reverse("f2f"))
                self.assertEqual(response.headers["Content-Type"], "application/pdf")
                self.assertIn("no-store", response.headers["Cache-Control"])
                self.assertEqual(b"".join(response.streaming_content), pdf)

    def test_sign_in_redirects_to_the_homepage(self):
        response = self.client.post(reverse("login"), {
            "username": "office-test",
            "password": "Magenta!Bridge!441",
        })
        self.assertRedirects(response, reverse("public_home"), fetch_redirect_response=False)

    def test_account_pages_supply_forms_to_the_site_shell(self):
        for route in ("login", "signup"):
            with self.subTest(route=route):
                page = self.client.get(reverse(route))
                self.assertContains(page, "id='root'")
                self.assertContains(page, 'id="website-page-content"')
                self.assertContains(page, 'name="csrfmiddlewaretoken"')
        self.client.force_login(self.staff)
        account = self.client.get(reverse("account"))
        self.assertContains(account, 'id="website-page-content"')
        self.assertContains(account, 'action="/logout/"')
        self.assertContains(account, 'href="/doctors/"')
        self.assertIn("no-store", account.headers["Cache-Control"])

    def test_clinical_urls_do_not_exist(self):
        for url in ("/api/records/me/", "/api/appointments/", "/api/preview/referrals/", "/portal/"):
            with self.subTest(url=url):
                self.assertEqual(self.client.get(url).status_code, 404)

    def test_callback_is_saved_and_readable_only_by_staff_and_admin(self):
        response = self.client.post(reverse("referral"), {
            "email": "office@example.invalid",
            "phone": "951-555-0100",
            "message": OfficeCallback.Message.REFERRAL_PROCESS,
        }, follow=True)
        self.assertContains(response, "Your office callback request was saved.")
        self.assertEqual(OfficeCallback.objects.count(), 1)
        self.client.get(reverse("referral"))
        self.assertEqual(OfficeCallback.objects.count(), 1)

        inbox = reverse("office_callback_inbox")
        self.assertEqual(self.client.get(inbox).status_code, 302)
        member = self.members.create_user("regular-test")
        self.client.force_login(member)
        self.assertEqual(self.client.get(inbox).status_code, 403)

        admin = self.members.create_superuser("admin-test")
        for account in (self.staff, admin):
            with self.subTest(account=account.username):
                self.client.force_login(account)
                response = self.client.get(inbox)
                self.assertContains(response, "office@example.invalid")
                self.assertIn("no-store", response.headers["Cache-Control"])

    def test_callback_rejects_free_text_messages_and_requires_csrf(self):
        url = reverse("referral")
        payload = {"email": "office@example.invalid", "phone": "951-555-0100", "message": "arbitrary text"}
        self.assertContains(self.client.post(url, payload), "Select a valid choice")
        self.assertEqual(Client(enforce_csrf_checks=True).post(url, payload).status_code, 403)
        self.assertFalse(OfficeCallback.objects.exists())

    def test_sign_up_and_login_require_csrf(self):
        client = Client(enforce_csrf_checks=True)
        for route in ("signup", "login"):
            with self.subTest(route=route):
                self.assertEqual(client.post(reverse(route), {}).status_code, 403)
