from django.urls import path
from .views import (RegisterView, UserProfileView, GoogleLoginView, PasswordResetRequestView, PasswordResetConfirmView, DemoPasswordResetView)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('profile/', UserProfileView.as_view(), name='user-profile'),
    path('google-login/', GoogleLoginView.as_view(), name='google-login'),
    path('password-reset/', PasswordResetRequestView.as_view(), name='password-reset'),
    path('password-reset/confirm/', PasswordResetConfirmView.as_view(), name='password-reset-confirm'),
    path('password-reset/demo/', DemoPasswordResetView.as_view(), name='demo-password-reset'),
]
