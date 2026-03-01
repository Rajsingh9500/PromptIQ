"""Serializer for prompt history CRUD."""

from rest_framework import serializers

from .models import PromptHistory


class PromptHistorySerializer(serializers.ModelSerializer):
    """
    Serializer for PromptHistory.
    User is set automatically from request.user (read-only).
    """

    user = serializers.HiddenField(default=serializers.CurrentUserDefault())

    class Meta:
        model = PromptHistory
        fields = (
            "id",
            "user",
            "raw_idea",
            "domain",
            "depth",
            "refined_prompt",
            "enhanced_prompt",
            "created_at",
        )
        read_only_fields = ("id", "created_at")
