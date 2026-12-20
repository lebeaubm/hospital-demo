from base64 import b64decode
from binascii import Error as Base64Error
from hashlib import sha256
from io import BytesIO

from django.conf import settings
from django.contrib import messages
from django.contrib.auth import get_user_model, login
from django.contrib.auth.decorators import login_required
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.views import LoginView
from django.core.cache import cache
from django.core.paginator import Paginator
from django.db import DatabaseError, IntegrityError, connection, transaction
from django.http import FileResponse, HttpResponse, HttpResponseForbidden, JsonResponse
from django.shortcuts import redirect
from django.template.response import TemplateResponse
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_GET, require_http_methods

from callbacks.forms import OfficeCallbackForm
from callbacks.models import OfficeCallback


def over_limit(action, value, limit):
    # The Render service starts one worker, so its cache is shared by all request threads.
    key = f"accounts:{action}:{sha256(value.encode()).hexdigest()}"
    cache.add(key, 0, timeout=300)
    try:
        return cache.incr(key) > limit
    except ValueError:
        cache.add(key, 1, timeout=300)
        return False


class WebsitePageResponse(TemplateResponse):
    @property
    def rendered_content(self):
        shell = (settings.PUBLIC_BUILD / "index.html").read_text(encoding="utf-8")
        content = super().rendered_content
        return shell.replace(
            "</body>",
            f'<template id="website-page-content">{content}</template></body>',
            1,
        )


class AccountLogin(LoginView):
    response_class = WebsitePageResponse

    def post(self, request, *args, **kwargs):
        username = request.POST.get("username", "").strip().casefold()
        if over_limit("login", username, 10):
            return HttpResponse("Too many sign-in attempts. Try again in a few minutes.", status=429)
        return super().post(request, *args, **kwargs)


@never_cache
@require_http_methods(["GET", "POST"])
def signup(request):
    form = UserCreationForm(request.POST if request.method == "POST" else None)
    if request.method == "POST":
        if over_limit("signup", request.META.get("REMOTE_ADDR", ""), 15):
            return HttpResponse("Too many sign-up attempts. Try again in a few minutes.", status=429)
        if form.is_valid():
            try:
                with transaction.atomic():
                    user = form.save()
            except IntegrityError:
                if not get_user_model().objects.filter(username=form.cleaned_data["username"]).exists():
                    raise
                form.add_error("username", "A user with that username already exists.")
            else:
                login(request, user)
                return redirect("public_home")
    return WebsitePageResponse(request, "signup.html", {"form": form})


@never_cache
@login_required
@require_GET
def account(request):
    return WebsitePageResponse(request, "account.html")


@never_cache
@require_http_methods(["GET", "POST"])
def referral(request):
    form = OfficeCallbackForm(request.POST if request.method == "POST" else None)
    if request.method == "POST":
        if over_limit("office-callback", request.META.get("REMOTE_ADDR", ""), 15):
            return WebsitePageResponse(request, "office_callback_form.html", {
                "form": form,
                "rate_limited": True,
            }, status=429)
        if form.is_valid():
            form.save()
            messages.success(request, "Your office callback request was saved.")
            return redirect("referral")
    return WebsitePageResponse(request, "office_callback_form.html", {"form": form})


@never_cache
@login_required
@require_GET
def office_callback_inbox(request):
    if not request.user.is_staff:
        return HttpResponseForbidden("Office callback requests are available to authorized staff.")
    pages = Paginator(OfficeCallback.objects.all(), 25)
    return WebsitePageResponse(request, "office_callback_inbox.html", {
        "page": pages.get_page(request.GET.get("page")),
    })


@never_cache
@require_GET
def account_session(request):
    return JsonResponse({
        "signedIn": request.user.is_authenticated,
        "canAccessDoctors": bool(request.user.is_authenticated and request.user.is_staff),
    })


@require_GET
def public_site(request):
    response = FileResponse((settings.PUBLIC_BUILD / "index.html").open("rb"), content_type="text/html")
    response.headers["Cache-Control"] = "no-cache"
    return response


@never_cache
@login_required
@require_GET
def doctors(request):
    if not request.user.is_staff:
        return HttpResponseForbidden("The Doctors page is available to authorized staff.")
    return public_site(request)


@never_cache
@login_required
@require_GET
def download_f2f(request):
    if not request.user.is_staff:
        return HttpResponseForbidden("The F2F template is available to authorized staff.")
    try:
        data = b64decode(settings.F2F_TEMPLATE_BASE64_PATH.read_bytes().strip(), validate=True)
    except (OSError, Base64Error):
        data = b""
    if not data.startswith(b"%PDF-"):
        return HttpResponse("The blank template is temporarily unavailable.", status=503)
    return FileResponse(
        BytesIO(data),
        as_attachment=True,
        filename="Home Health Services F2F Encounter Template.pdf",
        content_type="application/pdf",
    )


@require_GET
def health(request):
    if not settings.DEBUG and not (settings.PUBLIC_BUILD / "index.html").is_file():
        return HttpResponse("Unavailable", status=503)
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
    except DatabaseError:
        return HttpResponse("Unavailable", status=503)
    return HttpResponse("OK", content_type="text/plain")
