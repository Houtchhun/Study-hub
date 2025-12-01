from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    register, login, profile, send_phone_otp, verify_phone_otp, google_auth,
    UserViewSet, PublicationViewSet, GroupViewSet,
    CommentViewSet, ReviewViewSet, SavedPublicationViewSet, CollectionViewSet,
    NotificationViewSet, ReportViewSet
)

router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')
router.register(r'publications', PublicationViewSet, basename='publication')
router.register(r'groups', GroupViewSet, basename='group')
router.register(r'comments', CommentViewSet, basename='comment')
router.register(r'reviews', ReviewViewSet, basename='review')
router.register(r'saved', SavedPublicationViewSet, basename='saved')
router.register(r'collections', CollectionViewSet, basename='collection')
router.register(r'notifications', NotificationViewSet, basename='notification')
router.register(r'reports', ReportViewSet, basename='report')

urlpatterns = [
    # Authentication endpoints
    path('auth/register/', register, name='register'),
    path('auth/login/', login, name='login'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/phone/send-otp/', send_phone_otp, name='send_phone_otp'),
    path('auth/phone/verify-otp/', verify_phone_otp, name='verify_phone_otp'),
    path('auth/google/', google_auth, name='google_auth'),
    path('profile/', profile, name='profile'),
    
    # Router URLs
    path('', include(router.urls)),
]
