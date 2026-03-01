"""Admin configuration for prompt history — PromptIQ."""

from django.contrib import admin
from django.utils.html import format_html
from unfold.admin import ModelAdmin

from .models import PromptHistory


@admin.register(PromptHistory)
class PromptHistoryAdmin(ModelAdmin):
    list_display = ("user", "domain_badge", "depth_badge", "short_idea", "created_at")
    list_filter = ("domain", "depth", "created_at")
    search_fields = ("raw_idea", "user__email")
    readonly_fields = ("created_at",)
    ordering = ("-created_at",)
    list_per_page = 25
    date_hierarchy = "created_at"

    @admin.display(description="Domain")
    def domain_badge(self, obj):
        colors = {
            "technical": "#3b82f6",
            "business": "#10b981",
            "creative": "#f59e0b",
            "ai": "#8b5cf6",
        }
        color = colors.get(obj.domain, "#6b7280")
        return format_html(
            '<span style="background:{}; color:#fff; padding:2px 8px; '
            'border-radius:8px; font-size:11px;">{}</span>',
            color, obj.domain.title(),
        )

    @admin.display(description="Depth")
    def depth_badge(self, obj):
        return format_html(
            '<span style="background:#e5e7eb; color:#374151; padding:2px 8px; '
            'border-radius:8px; font-size:11px;">{}</span>',
            obj.depth.title() if obj.depth else "—",
        )

    @admin.display(description="Idea")
    def short_idea(self, obj):
        return obj.raw_idea[:80] + ("…" if len(obj.raw_idea) > 80 else "")
