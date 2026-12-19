from django.contrib import admin
from django.contrib.auth.views import LogoutView
from django.urls import path
from django.views.generic import RedirectView

from views import AccountLogin, account, download_f2f, health, signup

urlpatterns = [
    path("", account, name="account"),
    path("login/", AccountLogin.as_view(template_name="login.html"), name="login"),
    path("sign-up/", signup, name="signup"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("doctors/f2f/", download_f2f, name="f2f"),
    path("staff-admin/login/", RedirectView.as_view(pattern_name="login", query_string=True)),
    path("staff-admin/", admin.site.urls),
    path("health/", health, name="health"),
]
