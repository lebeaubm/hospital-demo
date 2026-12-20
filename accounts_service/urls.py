from django.contrib import admin
from django.contrib.auth.views import LogoutView
from django.urls import path, re_path
from django.views.generic import RedirectView

from views import AccountLogin, account, account_session, doctors, download_f2f, health, office_callback_inbox, public_site, referral, signup

urlpatterns = [
    path("account/", account, name="account"),
    path("account/session/", account_session, name="account_session"),
    path("login/", AccountLogin.as_view(template_name="login.html"), name="login"),
    path("sign-up/", signup, name="signup"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("doctors/", doctors, name="doctors"),
    path("doctors/f2f/", download_f2f, name="f2f"),
    path("referral", referral, name="referral"),
    path("referral/", referral),
    path("staff/office-callbacks/", office_callback_inbox, name="office_callback_inbox"),
    path("staff-admin/login/", RedirectView.as_view(pattern_name="login", query_string=True)),
    path("staff-admin/", admin.site.urls),
    path("health/", health, name="health"),
    path("", public_site, name="public_home"),
    re_path(r"^(?:about|team|contact|careers|services(?:/(?:primary-care|cardiology|orthopedics|pediatrics))?)/?$", public_site),
]
