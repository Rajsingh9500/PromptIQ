"""Admin for plans — PromptIQ."""
from django.contrib import admin
from django.utils.html import format_html, mark_safe
from unfold.admin import ModelAdmin
from .models import Plan, UserPlan


@admin.register(Plan)
class PlanAdmin(ModelAdmin):
    list_display = ("name", "tier_badge", "price_display", "prompts_per_day", "is_active")
    list_filter = ("tier", "is_active")
    list_editable = ("is_active",)
    search_fields = ("name",)

    @admin.display(description="Tier", ordering="tier")
    def tier_badge(self, obj):
        colors = {"free": "#3b82f6", "pro": "#f59e0b", "enterprise": "#8b5cf6"}
        icons = {"free": "🌱", "pro": "⚡", "enterprise": "🏢"}
        color = colors.get(obj.tier, "#6b7280")
        icon = icons.get(obj.tier, "📦")
        return format_html(
            '<span style="background:{}; color:#fff; padding:3px 10px; '
            'border-radius:12px; font-size:11px; font-weight:600;">{} {}</span>',
            color, icon, obj.tier.title(),
        )

    @admin.display(description="Price")
    def price_display(self, obj):
        if obj.price_monthly == 0:
            return mark_safe('<span style="color:#10b981; font-weight:600;">Free</span>')
        return format_html('₹{}/mo', obj.price_monthly)


from django.utils import timezone
from datetime import timedelta
from django.contrib import messages

@admin.register(UserPlan)
class UserPlanAdmin(ModelAdmin):
    list_display = ("user", "plan", "status_badge", "duration_months", "payment_reference", "started_at", "expires_at")
    list_filter = ("status", "plan")
    search_fields = ("user__email", "payment_reference")
    raw_id_fields = ("user",)
    actions = ["approve_plans", "reject_plans"]

    @admin.display(description="Status", ordering="status")
    def status_badge(self, obj):
        colors = {"pending": "#f59e0b", "active": "#10b981", "expired": "#ef4444"}
        labels = {"pending": "⏳ Pending", "active": "✅ Active", "expired": "❌ Expired"}
        color = colors.get(obj.status, "#6b7280")
        label = labels.get(obj.status, obj.status.title())
        return format_html(
            '<span style="background:{}; color:#fff; padding:3px 10px; '
            'border-radius:12px; font-size:11px; font-weight:600;">{}</span>',
            color, label
        )

    @admin.action(description="✅ Approve Selected Plans")
    def approve_plans(self, request, queryset):
        import threading
        from django.core.mail import send_mail
        from django.conf import settings
        
        count = 0
        now = timezone.now()
        for user_plan in queryset.filter(status="pending"):
            user_plan.status = "active"
            user_plan.started_at = now
            # Approximate each month as 30 days for billing
            user_plan.expires_at = now + timedelta(days=30 * user_plan.duration_months)
            user_plan.save()
            count += 1
            
            # Send confirmation email to the user
            user = user_plan.user
            plan = user_plan.plan
            subject = f"Your {plan.name} Plan is Now Active! 🎉"
            message = (
                f"Hello {user.first_name or user.email},\n\n"
                f"Great news! Your payment has been verified, and your {plan.name} subscription is now active.\n\n"
                f"Subscription Details:\n"
                f"- Plan: {plan.name}\n"
                f"- Duration: {user_plan.duration_months} Month(s)\n"
                f"- Expiration Date: {user_plan.expires_at.strftime('%Y-%m-%d')}\n\n"
                f"You can now enjoy all the premium features of PromptIQ! Head over to the app to get started.\n\n"
                f"Best regards,\n"
                f"The PromptIQ Team"
            )
            def send_confirmation(u_email, subj, msg):
                try:
                    send_mail(
                        subj,
                        msg,
                        settings.DEFAULT_FROM_EMAIL,
                        [u_email],
                        fail_silently=True,
                    )
                except Exception as e:
                    print(f"Failed to send confirmation email to {u_email}: {e}")

            threading.Thread(target=send_confirmation, args=(user.email, subject, message)).start()
        
        self.message_user(request, f"Successfully approved {count} plan(s).", messages.SUCCESS)

    @admin.action(description="❌ Reject Selected Plans")
    def reject_plans(self, request, queryset):
        updated = queryset.filter(status="pending").update(status="expired")
        self.message_user(request, f"Rejected {updated} plan(s).", messages.WARNING)
