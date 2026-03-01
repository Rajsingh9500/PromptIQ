"""Subscription plan models."""

from django.conf import settings
from django.db import models
from django.utils import timezone


class Plan(models.Model):
    """Available subscription plans."""

    TIER_CHOICES = [
        ("free", "Free"),
        ("pro", "Pro"),
        ("enterprise", "Enterprise"),
    ]

    name = models.CharField(max_length=50, unique=True)
    tier = models.CharField(max_length=20, choices=TIER_CHOICES, unique=True)
    price_monthly = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    prompts_per_day = models.IntegerField(default=10, help_text="0 = unlimited")
    history_days = models.IntegerField(default=7, help_text="0 = forever")
    file_uploads = models.BooleanField(default=False)
    priority_support = models.BooleanField(default=False)
    description = models.TextField(blank=True, default="")
    features = models.JSONField(default=list, help_text="List of feature strings")
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["price_monthly"]

    def __str__(self):
        return f"{self.name} (${self.price_monthly}/mo)"


class UserPlan(models.Model):
    """Tracks a user's current subscription."""

    STATUS_CHOICES = [
        ("pending", "Pending Approval"),
        ("active", "Active"),
        ("expired", "Expired"),
    ]

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="plan",
    )
    plan = models.ForeignKey(Plan, on_delete=models.SET_NULL, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active")
    duration_months = models.IntegerField(default=1, help_text="Number of months requested")
    payment_reference = models.CharField(max_length=100, blank=True, default="", help_text="UPI ID or Transaction Reference")
    started_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.user.email} → {self.plan.name if self.plan else 'None'}"

    @property
    def is_expired(self):
        if not self.expires_at:
            return False
        return timezone.now() > self.expires_at
