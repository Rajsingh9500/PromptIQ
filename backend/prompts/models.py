"""Prompt history model — stores generated prompts per user."""

from django.conf import settings
from django.db import models


class PromptHistory(models.Model):
    """A saved prompt generation result."""

    DOMAIN_CHOICES = [
        ("technical", "Technical"),
        ("business", "Business"),
        ("creative", "Creative"),
        ("ai", "AI / ML"),
        ("general", "General"),
    ]

    DEPTH_CHOICES = [
        ("beginner", "Beginner"),
        ("intermediate", "Intermediate"),
        ("advanced", "Advanced"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="prompt_history",
        db_index=True,
    )
    raw_idea = models.TextField(help_text="The user's original idea/input")
    domain = models.CharField(max_length=20, choices=DOMAIN_CHOICES, default="general")
    depth = models.CharField(max_length=20, choices=DEPTH_CHOICES, default="intermediate")
    refined_prompt = models.TextField(help_text="The generated refined prompt")
    enhanced_prompt = models.TextField(
        blank=True, default="", help_text="The enhanced prompt with CoT"
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        verbose_name = "prompt history"
        verbose_name_plural = "prompt histories"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "-created_at"], name="idx_user_created"),
        ]

    def __str__(self):
        return f"{self.user.email} — {self.raw_idea[:60]}"
