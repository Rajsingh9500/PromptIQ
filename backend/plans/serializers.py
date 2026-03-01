"""Serializers for plans."""

from rest_framework import serializers
from .models import Plan, UserPlan


class PlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = Plan
        fields = ("id", "name", "tier", "price_monthly", "prompts_per_day",
                  "history_days", "file_uploads", "priority_support",
                  "description", "features")


class UserPlanSerializer(serializers.ModelSerializer):
    plan = PlanSerializer(read_only=True)

    class Meta:
        model = UserPlan
        fields = ("id", "plan", "status", "duration_months", "payment_reference", "started_at", "expires_at", "is_expired")


class SelectPlanSerializer(serializers.Serializer):
    plan_id = serializers.IntegerField()
    duration_months = serializers.IntegerField(min_value=1, max_value=12, default=1)
    payment_reference = serializers.CharField(max_length=100, allow_blank=True, default="")
