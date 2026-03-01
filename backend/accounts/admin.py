"""Admin configuration for PromptIQ — Custom User Management."""

from django.contrib import admin, messages
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.utils.translation import gettext_lazy as _, ngettext
from django.utils.html import format_html, mark_safe
from django.db.models import Count, Q
from django.utils import timezone
from datetime import timedelta
from unfold.admin import ModelAdmin

from .models import CustomUser


@admin.register(CustomUser)
class CustomUserAdmin(BaseUserAdmin, ModelAdmin):
    model = CustomUser

    # ── List Display ──────────────────────────────────────────
    list_display = (
        "email",
        "first_name",
        "role_badge",
        "status_badge",
        "prompt_count",
        "date_joined",
        "last_login",
    )
    list_filter = ("is_staff", "is_superuser", "is_active", "date_joined")
    search_fields = ("email", "first_name", "last_name")
    ordering = ("-date_joined",)
    list_per_page = 25
    date_hierarchy = "date_joined"

    # ── Custom Columns ────────────────────────────────────────

    @admin.display(description="Role", ordering="is_superuser")
    def role_badge(self, obj):
        if obj.is_superuser:
            return mark_safe(
                '<span style="background:#ef4444; color:#fff; padding:3px 10px; '
                'border-radius:12px; font-size:11px; font-weight:600;">🛡️ Super Admin</span>'
            )
        elif obj.is_staff:
            return mark_safe(
                '<span style="background:#f59e0b; color:#fff; padding:3px 10px; '
                'border-radius:12px; font-size:11px; font-weight:600;">⚙️ Staff</span>'
            )
        return mark_safe(
            '<span style="background:#3b82f6; color:#fff; padding:3px 10px; '
            'border-radius:12px; font-size:11px; font-weight:600;">👤 User</span>'
        )

    @admin.display(description="Status", ordering="is_active")
    def status_badge(self, obj):
        if obj.is_active:
            return mark_safe(
                '<span style="background:#10b981; color:#fff; padding:3px 10px; '
                'border-radius:12px; font-size:11px;">✅ Active</span>'
            )
        return mark_safe(
            '<span style="background:#6b7280; color:#fff; padding:3px 10px; '
            'border-radius:12px; font-size:11px;">🚫 Inactive</span>'
        )

    @admin.display(description="Prompts")
    def prompt_count(self, obj):
        count = getattr(obj, "_prompt_count", None)
        if count is None:
            from prompts.models import PromptHistory
            count = PromptHistory.objects.filter(user=obj).count()
        return format_html(
            '<span style="background:#8b5cf6; color:#fff; padding:2px 8px; '
            'border-radius:8px; font-size:11px;">{}</span>',
            count,
        )

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        qs = qs.annotate(_prompt_count=Count("prompt_history"))
        return qs

    # ── Admin Actions ─────────────────────────────────────────
    actions = [
        "make_admin",
        "remove_admin",
        "make_staff",
        "remove_staff",
        "activate_users",
        "deactivate_users",
    ]

    @admin.action(description="🛡️ Promote to Super Admin (Staff + Superuser)")
    def make_admin(self, request, queryset):
        # Don't allow changing yourself
        qs = queryset.exclude(pk=request.user.pk)
        updated = qs.update(is_staff=True, is_superuser=True)
        self.message_user(
            request,
            ngettext(
                "%d user was promoted to Super Admin.",
                "%d users were promoted to Super Admin.",
                updated,
            ) % updated,
            messages.SUCCESS,
        )

    @admin.action(description="❌ Remove Admin Privileges (Demote to User)")
    def remove_admin(self, request, queryset):
        # Prevent removing your own admin access
        qs = queryset.exclude(pk=request.user.pk)
        updated = qs.update(is_staff=False, is_superuser=False)
        self.message_user(
            request,
            ngettext(
                "%d user was demoted to regular user.",
                "%d users were demoted to regular user.",
                updated,
            ) % updated,
            messages.WARNING,
        )

    @admin.action(description="⚙️ Make Staff (Can access admin panel)")
    def make_staff(self, request, queryset):
        updated = queryset.exclude(pk=request.user.pk).update(is_staff=True)
        self.message_user(
            request,
            ngettext(
                "%d user was granted staff access.",
                "%d users were granted staff access.",
                updated,
            ) % updated,
            messages.SUCCESS,
        )

    @admin.action(description="🚫 Remove Staff Access")
    def remove_staff(self, request, queryset):
        updated = queryset.exclude(pk=request.user.pk).update(is_staff=False, is_superuser=False)
        self.message_user(
            request,
            ngettext(
                "%d user had staff access removed.",
                "%d users had staff access removed.",
                updated,
            ) % updated,
            messages.WARNING,
        )

    @admin.action(description="✅ Activate Selected Users")
    def activate_users(self, request, queryset):
        updated = queryset.update(is_active=True)
        self.message_user(
            request,
            ngettext(
                "%d user was activated.",
                "%d users were activated.",
                updated,
            ) % updated,
            messages.SUCCESS,
        )

    @admin.action(description="🚫 Deactivate Selected Users")
    def deactivate_users(self, request, queryset):
        qs = queryset.exclude(pk=request.user.pk)
        updated = qs.update(is_active=False)
        self.message_user(
            request,
            ngettext(
                "%d user was deactivated.",
                "%d users were deactivated.",
                updated,
            ) % updated,
            messages.WARNING,
        )

    # ── Dashboard Stats in Change List ────────────────────────
    def changelist_view(self, request, extra_context=None):
        extra_context = extra_context or {}

        now = timezone.now()
        today = now.replace(hour=0, minute=0, second=0, microsecond=0)
        last_7_days = now - timedelta(days=7)
        last_30_days = now - timedelta(days=30)

        total = CustomUser.objects.count()
        active = CustomUser.objects.filter(is_active=True).count()
        admins = CustomUser.objects.filter(is_superuser=True).count()
        staff = CustomUser.objects.filter(is_staff=True, is_superuser=False).count()
        new_today = CustomUser.objects.filter(date_joined__gte=today).count()
        new_7d = CustomUser.objects.filter(date_joined__gte=last_7_days).count()
        new_30d = CustomUser.objects.filter(date_joined__gte=last_30_days).count()

        extra_context.update({
            "total_users_count": total,
            "active_users_count": active,
            "admin_count": admins,
            "staff_count": staff,
            "new_today": new_today,
            "new_7d": new_7d,
            "new_30d": new_30d,
        })
        return super().changelist_view(request, extra_context=extra_context)

    # ── Fieldsets ──────────────────────────────────────────────
    fieldsets = (
        (None, {"fields": ("email", "password")}),
        (_("Personal Info"), {"fields": ("first_name", "last_name")}),
        (
            _("Permissions"),
            {
                "fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions"),
                "description": "Control what this user can access. "
                               "Staff = can log into admin panel. "
                               "Superuser = full admin access to everything.",
            },
        ),
        (_("Important Dates"), {"fields": ("last_login", "date_joined")}),
    )
    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": ("email", "first_name", "password1", "password2", "is_staff", "is_superuser"),
            },
        ),
    )
    readonly_fields = ("last_login", "date_joined")


# ── Admin Site Branding ───────────────────────────────────────
admin.site.site_header = "⚡ PromptIQ Administration"
admin.site.site_title = "PromptIQ Admin"
admin.site.index_title = "Dashboard"
