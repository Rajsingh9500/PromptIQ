"""URL routing for the prompts app."""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register(r"", views.PromptHistoryViewSet, basename="prompt-history")

app_name = "prompts"

urlpatterns = [
    path("generate/", views.GenerateAIPromptView.as_view(), name="generate-ai"),
    path("", include(router.urls)),
]
