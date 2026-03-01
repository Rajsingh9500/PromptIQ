"""Seed default subscription plans."""

from django.core.management.base import BaseCommand
from plans.models import Plan


class Command(BaseCommand):
    help = "Create default subscription plans"

    def handle(self, *args, **options):
        plans = [
            {
                "name": "Free",
                "tier": "free",
                "price_monthly": 0,
                "prompts_per_day": 10,
                "history_days": 7,
                "file_uploads": False,
                "priority_support": False,
                "description": "Get started with basic prompt building",
                "features": [
                    "10 prompts per day",
                    "7-day history",
                    "All domains & depths",
                    "Copy & export prompts",
                    "5 preset templates",
                ],
            },
            {
                "name": "Pro",
                "tier": "pro",
                "price_monthly": 199,
                "prompts_per_day": 0,
                "history_days": 0,
                "file_uploads": True,
                "priority_support": False,
                "description": "Unlimited prompts for professionals",
                "features": [
                    "Unlimited prompts",
                    "Forever history",
                    "All domains & depths",
                    "File attachments (PDF, images)",
                    "Voice input",
                    "20+ preset templates",
                    "Priority generation",
                ],
            },
            {
                "name": "Enterprise",
                "tier": "enterprise",
                "price_monthly": 499,
                "prompts_per_day": 0,
                "history_days": 0,
                "file_uploads": True,
                "priority_support": True,
                "description": "Full power for teams and businesses",
                "features": [
                    "Everything in Pro",
                    "Priority support",
                    "Custom domain presets",
                    "API access",
                    "Team collaboration",
                    "Advanced analytics",
                    "Dedicated account manager",
                ],
            },
        ]

        for plan_data in plans:
            plan, created = Plan.objects.update_or_create(
                tier=plan_data["tier"],
                defaults=plan_data,
            )
            action = "Created" if created else "Updated"
            self.stdout.write(f"  {action}: {plan.name} (${plan.price_monthly}/mo)")

        self.stdout.write(self.style.SUCCESS("✅ Plans seeded successfully!"))
