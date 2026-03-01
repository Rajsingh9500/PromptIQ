"""Root URL configuration for PromptIQ API."""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    path("admin/", admin.site.urls),

    # ── Auth ───────────────────────────────────────────────
    path("api/auth/", include("accounts.urls")),

    # ── JWT Token endpoints ────────────────────────────────
    path("api/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),

    # ── Prompts ────────────────────────────────────────────
    path("api/prompts/", include("prompts.urls")),

    # ── Plans ──────────────────────────────────────────────
    path("api/plans/", include("plans.urls")),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
