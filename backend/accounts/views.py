"""Auth views: register, login, logout, current user profile."""

from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from .serializers import (
    CustomTokenObtainPairSerializer,
    LogoutSerializer,
    RegisterSerializer,
    UserSerializer,
)


class RegisterView(generics.CreateAPIView):
    """POST /api/auth/register/ — create a new user and return JWT tokens."""

    serializer_class = RegisterSerializer
    permission_classes = (permissions.AllowAny,)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        # Generate tokens for immediate login
        refresh = RefreshToken.for_user(user)

        return Response(
            {
                "user": UserSerializer(user).data,
                "tokens": {
                    "access": str(refresh.access_token),
                    "refresh": str(refresh),
                },
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(TokenObtainPairView):
    """POST /api/auth/login/ — authenticate and return JWT tokens + user info."""

    serializer_class = CustomTokenObtainPairSerializer
    permission_classes = (permissions.AllowAny,)


class LogoutView(generics.GenericAPIView):
    """POST /api/auth/logout/ — blacklist the refresh token."""

    serializer_class = LogoutSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"detail": "Successfully logged out."},
            status=status.HTTP_205_RESET_CONTENT,
        )


class MeView(generics.RetrieveAPIView):
    """GET /api/auth/me/ — return the current authenticated user's profile."""

    serializer_class = UserSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_object(self):
        return self.request.user

from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.utils.http import urlsafe_base64_encode
from django.utils.encoding import force_bytes
from django.conf import settings

from .serializers import PasswordResetRequestSerializer, PasswordResetConfirmSerializer

User = get_user_model()

class PasswordResetRequestView(generics.GenericAPIView):
    """POST /api/auth/password-reset/ — send a password reset email."""
    serializer_class = PasswordResetRequestSerializer
    permission_classes = (permissions.AllowAny,)

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"]
        print(f"[PASSWORD RESET] Requested for email: {email}")

        user = User.objects.filter(email__iexact=email).first()
        if user:
            print(f"[PASSWORD RESET] User found: {user.email} (id={user.pk})")
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)

            # Determine the frontend URL based on allowed origins or fallback
            frontend_url = "http://localhost:5173" 
            if hasattr(settings, "CORS_ALLOWED_ORIGINS") and settings.CORS_ALLOWED_ORIGINS:
                frontend_url = settings.CORS_ALLOWED_ORIGINS[0]

            reset_link = f"{frontend_url}/reset-password?uid={uid}&token={token}"
            print(f"[PASSWORD RESET] Reset link: {reset_link}")

            context = {
                "user": user,
                "reset_link": reset_link,
                "site_name": "PromptIQ",
            }
            email_html_message = render_to_string("accounts/password_reset_email.html", context)
            
            try:
                from_email = getattr(settings, "DEFAULT_FROM_EMAIL", settings.EMAIL_HOST_USER)
                print(f"[PASSWORD RESET] Sending from: {from_email} to: {user.email}")
                send_mail(
                    subject="Password Reset Request - PromptIQ",
                    message=f"Please use this link to reset your password: {reset_link}",
                    from_email=from_email,
                    recipient_list=[user.email],
                    html_message=email_html_message,
                    fail_silently=False,
                )
                print(f"[PASSWORD RESET] Email sent successfully to {user.email}!")
            except Exception as e:
                print(f"[PASSWORD RESET] FAILED to send email: {e}")
                import traceback
                traceback.print_exc()
        else:
            print(f"[PASSWORD RESET] No user found with email: {email}")

        # Always return success to prevent email enumeration
        return Response(
            {"detail": "If an account with this email exists, a reset link has been sent."},
            status=status.HTTP_200_OK
        )

class PasswordResetConfirmView(generics.GenericAPIView):
    """POST /api/auth/password-reset/confirm/ — verify token and set new password."""
    serializer_class = PasswordResetConfirmSerializer
    permission_classes = (permissions.AllowAny,)

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"detail": "Password has been successfully reset."},
            status=status.HTTP_200_OK
        )

from rest_framework.views import APIView

class SystemConfigView(APIView):
    """GET /api/auth/system-config/ — Check system configurations like SMTP status."""
    permission_classes = (permissions.AllowAny,)

    def get(self, request, *args, **kwargs):
        is_smtp_configured = settings.EMAIL_BACKEND == "django.core.mail.backends.smtp.EmailBackend"
        return Response(
            {
                "smtp_configured": is_smtp_configured,
            },
            status=status.HTTP_200_OK
        )
