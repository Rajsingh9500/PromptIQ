"""Views for prompt history and AI-powered prompt generation."""

import logging

from rest_framework import permissions, status, viewsets
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from .ai_engine import generate_ai_prompt
from .models import PromptHistory
from .serializers import PromptHistorySerializer

logger = logging.getLogger(__name__)


class IsOwner(permissions.BasePermission):
    """Only allow the owner of an object to access it."""

    def has_object_permission(self, request, view, obj):
        return obj.user == request.user


class PromptHistoryViewSet(viewsets.ModelViewSet):
    """
    Prompt history CRUD — scoped to the authenticated user.

    list:   GET    /api/prompts/         → paginated history (newest first)
    create: POST   /api/prompts/         → save a new prompt
    read:   GET    /api/prompts/{id}/    → single prompt detail
    delete: DELETE /api/prompts/{id}/    → delete own prompt
    """

    serializer_class = PromptHistorySerializer
    permission_classes = (permissions.IsAuthenticated, IsOwner)
    http_method_names = ["get", "post", "delete", "head", "options"]

    def get_queryset(self):
        """Return only the current user's prompts, newest first."""
        return PromptHistory.objects.filter(user=self.request.user).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def perform_destroy(self, instance):
        if instance.user != self.request.user:
            raise PermissionDenied("You can only delete your own prompts.")
        instance.delete()


class GenerateAIPromptView(APIView):
    """Generate AI-powered prompts using Google Gemini.

    POST /api/prompts/generate/
    Body: {"raw_idea": "...", "domain": "technical", "depth": "intermediate"}
    Returns: {"refined_prompt": "...", "enhanced_prompt": "...", "source": "ai"}
    """

    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        raw_idea = request.data.get("raw_idea", "").strip()
        domain = request.data.get("domain", "general")
        depth = request.data.get("depth", "intermediate")

        if not raw_idea:
            return Response(
                {"error": "raw_idea is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if len(raw_idea) > 5000:
            return Response(
                {"error": "raw_idea must be under 5000 characters"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        result = generate_ai_prompt(raw_idea, domain, depth)

        if result is None:
            return Response(
                {"error": "AI generation unavailable. Please use client-side engine."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        return Response({
            "refined_prompt": result["refined_prompt"],
            "enhanced_prompt": result["enhanced_prompt"],
            "source": "ai",
        })
