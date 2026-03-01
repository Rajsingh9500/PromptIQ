"""Plan views — list plans, get/set user plan."""

from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Plan, UserPlan
from .serializers import PlanSerializer, SelectPlanSerializer, UserPlanSerializer


class PlanListView(generics.ListAPIView):
    """GET /api/plans/ — list all active plans (public)."""
    queryset = Plan.objects.filter(is_active=True)
    serializer_class = PlanSerializer
    permission_classes = (permissions.AllowAny,)
    pagination_class = None


class CurrentPlanView(generics.RetrieveAPIView):
    """GET /api/plans/current/ — get user's active plan."""
    serializer_class = UserPlanSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_object(self):
        user_plan, created = UserPlan.objects.get_or_create(
            user=self.request.user,
            defaults={"plan": Plan.objects.filter(tier="free").first()},
        )
        return user_plan


import threading
from django.core.mail import send_mail
from django.conf import settings

class SelectPlanView(APIView):
    """POST /api/plans/select/ — select/change plan."""
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        serializer = SelectPlanSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            plan = Plan.objects.get(id=serializer.validated_data["plan_id"], is_active=True)
        except Plan.DoesNotExist:
            return Response({"detail": "Plan not found."}, status=status.HTTP_404_NOT_FOUND)

        duration_months = serializer.validated_data.get("duration_months", 1)
        payment_reference = serializer.validated_data.get("payment_reference", "")

        user_plan, _ = UserPlan.objects.get_or_create(user=request.user)
        user_plan.plan = plan
        
        if plan.tier == "free":
            # Free tier is active immediately
            user_plan.status = "active"
            user_plan.duration_months = 1
            user_plan.payment_reference = ""
        else:
            # Paid tiers go to pending
            user_plan.status = "pending"
            user_plan.duration_months = duration_months
            user_plan.payment_reference = payment_reference

        user_plan.save()

        # Send email to admin asynchronously if this is a paid plan
        if plan.tier != "free":
            self.notify_admin(request.user, plan, duration_months, payment_reference)

        return Response(UserPlanSerializer(user_plan).data)

    def notify_admin(self, user, plan, duration, ref):
        subject = f"New Plan Request: {plan.name} from {user.email}"
        message = (
            f"User {user.email} has requested a {duration}-month subscription to the {plan.name} plan.\n\n"
            f"Payment Reference / UPI ID: {ref}\n\n"
            f"Please verify this payment and approve the request from the Django Admin Panel:\n"
            f"http://127.0.0.1:8000/admin/plans/userplan/"
        )
        def send():
            try:
                send_mail(
                    subject,
                    message,
                    settings.DEFAULT_FROM_EMAIL,
                    [settings.DEFAULT_FROM_EMAIL], # Send to admin's own email
                    fail_silently=True,
                )
            except Exception as e:
                print(f"Failed to send admin notification: {e}")
        
        threading.Thread(target=send).start()
