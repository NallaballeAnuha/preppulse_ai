from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from . import views

urlpatterns = [
    path('register/', views.register_user, name='register'),
    path('login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('demo-login/', views.demo_login, name='demo_login'),
    path('analyze/', views.analyze_resume, name='analyze_resume'),
    path('interview/<int:session_id>/submit/', views.submit_interview, name='submit_interview'),
    path('dashboard/', views.get_dashboard, name='get_dashboard'),
]