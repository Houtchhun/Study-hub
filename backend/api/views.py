from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model
from django.db.models import Q, Avg
from .models import (
    Group, GroupMembership, Publication, CoAuthor, Comment,
    Review, SavedPublication, Collection, Follow, Notification, Report, PhoneOTP
)
from .serializers import (
    UserSerializer, UserPublicSerializer, GroupSerializer, GroupMembershipSerializer,
    PublicationSerializer, CoAuthorSerializer, CommentSerializer, ReviewSerializer,
    SavedPublicationSerializer, CollectionSerializer, FollowSerializer, NotificationSerializer, ReportSerializer
)
from .otp_service import OTPService

User = get_user_model()


# Authentication Views
@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """Register a new user"""
    serializer = UserSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    """Login user"""
    from django.contrib.auth import authenticate
    
    email = request.data.get('email')
    password = request.data.get('password')
    
    if not email or not password:
        return Response({'error': 'Email and password required'}, 
                       status=status.HTTP_400_BAD_REQUEST)
    
    user = authenticate(username=email, password=password)
    if not user:
        return Response({'error': 'Invalid credentials'}, 
                       status=status.HTTP_401_UNAUTHORIZED)
    
    refresh = RefreshToken.for_user(user)
    return Response({
        'user': UserSerializer(user).data,
        'access': str(refresh.access_token),
        'refresh': str(refresh),
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def profile(request):
    """Get current user profile"""
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([AllowAny])
def send_phone_otp(request):
    """Send OTP to phone number"""
    phone_number = request.data.get('phone_number')
    
    if not phone_number:
        return Response({'error': 'Phone number is required'}, status=status.HTTP_400_BAD_REQUEST)
    
    # Check if phone already registered
    if User.objects.filter(phone_number=phone_number).exists():
        return Response({'error': 'Phone number already registered'}, status=status.HTTP_400_BAD_REQUEST)
    
    otp_obj, success, message = OTPService.send_otp(phone_number)
    
    if success:
        return Response({
            'message': message,
            'phone_number': str(phone_number)
        })
    else:
        return Response({'error': message}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([AllowAny])
def verify_phone_otp(request):
    """Verify OTP and register/login user with phone"""
    phone_number = request.data.get('phone_number')
    otp_code = request.data.get('otp')
    username = request.data.get('username', '')
    
    if not phone_number or not otp_code:
        return Response({'error': 'Phone number and OTP are required'}, status=status.HTTP_400_BAD_REQUEST)
    
    success, message = OTPService.verify_otp(phone_number, otp_code)
    
    if not success:
        return Response({'error': message}, status=status.HTTP_400_BAD_REQUEST)
    
    # Check if user exists
    user = User.objects.filter(phone_number=phone_number).first()
    
    if not user:
        # Create new user
        if not username:
            username = f"user_{phone_number.as_e164[-6:]}"
        
        user = User.objects.create(
            username=username,
            phone_number=phone_number,
            phone_verified=True,
            is_verified=True
        )
    else:
        # Update existing user
        user.phone_verified = True
        user.is_verified = True
        user.save()
    
    # Generate JWT tokens
    refresh = RefreshToken.for_user(user)
    
    return Response({
        'message': 'Phone verified successfully',
        'user': UserSerializer(user).data,
        'access': str(refresh.access_token),
        'refresh': str(refresh),
    })


@api_view(['POST'])
@permission_classes([AllowAny])
def google_auth(request):
    """Authenticate with Google OAuth token"""
    from google.oauth2 import id_token
    from google.auth.transport import requests as google_requests
    from django.conf import settings
    
    token = request.data.get('token')
    
    if not token:
        return Response({'error': 'Token is required'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        # Verify Google token
        idinfo = id_token.verify_oauth2_token(
            token,
            google_requests.Request(),
            settings.SOCIAL_AUTH_GOOGLE_OAUTH2_KEY
        )
        
        email = idinfo.get('email')
        first_name = idinfo.get('given_name', '')
        last_name = idinfo.get('family_name', '')
        picture = idinfo.get('picture', '')
        
        if not email:
            return Response({'error': 'Email not provided by Google'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Get or create user
        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                'username': email.split('@')[0],
                'first_name': first_name,
                'last_name': last_name,
                'is_verified': True,
            }
        )
        
        if created:
            user.set_unusable_password()
            user.save()
        
        # Generate JWT tokens
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'message': 'Google authentication successful',
            'user': UserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        })
        
    except ValueError as e:
        return Response({'error': f'Invalid token: {str(e)}'}, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        return Response({'error': f'Authentication failed: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ViewSets
class UserViewSet(viewsets.ModelViewSet):
    """ViewSet for User model"""
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action in ['list', 'retrieve']:
            return UserPublicSerializer
        return UserSerializer
    
    @action(detail=True, methods=['get'])
    def publications(self, request, pk=None):
        """Get user's publications"""
        user = self.get_object()
        publications = Publication.objects.filter(author=user)
        serializer = PublicationSerializer(publications, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def groups(self, request, pk=None):
        """Get user's groups"""
        user = self.get_object()
        memberships = GroupMembership.objects.filter(user=user, status='accepted')
        groups = [m.group for m in memberships]
        serializer = GroupSerializer(groups, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def follow(self, request, pk=None):
        """Follow a user"""
        user_to_follow = self.get_object()
        if user_to_follow == request.user:
            return Response({'error': 'Cannot follow yourself'}, 
                          status=status.HTTP_400_BAD_REQUEST)
        
        follow, created = Follow.objects.get_or_create(
            follower=request.user,
            following=user_to_follow
        )
        if not created:
            return Response({'message': 'Already following'}, 
                          status=status.HTTP_400_BAD_REQUEST)
        
        return Response({'message': 'Successfully followed'})
    
    @action(detail=True, methods=['post'])
    def unfollow(self, request, pk=None):
        """Unfollow a user"""
        user_to_unfollow = self.get_object()
        Follow.objects.filter(follower=request.user, following=user_to_unfollow).delete()
        return Response({'message': 'Successfully unfollowed'})


class PublicationViewSet(viewsets.ModelViewSet):
    """ViewSet for Publication model"""
    queryset = Publication.objects.all()
    serializer_class = PublicationSerializer
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAuthenticated()]
    
    def perform_create(self, serializer):
        serializer.save(author=self.request.user)
    
    def get_queryset(self):
        queryset = Publication.objects.all()
        
        # Filter by status
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Filter by author
        author_id = self.request.query_params.get('author')
        if author_id:
            queryset = queryset.filter(author_id=author_id)
        
        # Filter by group
        group_id = self.request.query_params.get('group')
        if group_id:
            queryset = queryset.filter(group_id=group_id)
        
        # Search
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(abstract__icontains=search) |
                Q(keywords__icontains=search)
            )
        
        return queryset
    
    @action(detail=True, methods=['post'])
    def increment_views(self, request, pk=None):
        """Increment views count"""
        publication = self.get_object()
        publication.views_count += 1
        publication.save()
        return Response({'views_count': publication.views_count})
    
    @action(detail=True, methods=['post'])
    def increment_downloads(self, request, pk=None):
        """Increment downloads count"""
        publication = self.get_object()
        publication.downloads_count += 1
        publication.save()
        return Response({'downloads_count': publication.downloads_count})
    
    @action(detail=True, methods=['get'])
    def comments(self, request, pk=None):
        """Get publication comments"""
        publication = self.get_object()
        comments = Comment.objects.filter(publication=publication, parent_comment=None)
        serializer = CommentSerializer(comments, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def reviews(self, request, pk=None):
        """Get publication reviews"""
        publication = self.get_object()
        reviews = Review.objects.filter(publication=publication)
        serializer = ReviewSerializer(reviews, many=True)
        return Response(serializer.data)


class GroupViewSet(viewsets.ModelViewSet):
    """ViewSet for Group model"""
    queryset = Group.objects.all()
    serializer_class = GroupSerializer
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAuthenticated()]
    
    def perform_create(self, serializer):
        group = serializer.save(created_by=self.request.user)
        # Automatically add creator as admin
        GroupMembership.objects.create(
            user=self.request.user,
            group=group,
            role='admin',
            status='accepted'
        )
    
    @action(detail=True, methods=['get'])
    def members(self, request, pk=None):
        """Get group members"""
        group = self.get_object()
        memberships = GroupMembership.objects.filter(group=group, status='accepted')
        serializer = GroupMembershipSerializer(memberships, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def join(self, request, pk=None):
        """Request to join group"""
        group = self.get_object()
        membership, created = GroupMembership.objects.get_or_create(
            user=request.user,
            group=group,
            defaults={'status': 'pending' if group.is_private else 'accepted'}
        )
        if not created:
            return Response({'error': 'Already a member or request pending'}, 
                          status=status.HTTP_400_BAD_REQUEST)
        
        return Response({
            'message': 'Request sent' if group.is_private else 'Joined successfully'
        })
    
    @action(detail=True, methods=['post'])
    def leave(self, request, pk=None):
        """Leave group"""
        group = self.get_object()
        GroupMembership.objects.filter(user=request.user, group=group).delete()
        return Response({'message': 'Left group successfully'})
    
    @action(detail=True, methods=['get'])
    def publications(self, request, pk=None):
        """Get group publications"""
        group = self.get_object()
        publications = Publication.objects.filter(group=group)
        serializer = PublicationSerializer(publications, many=True)
        return Response(serializer.data)


class CommentViewSet(viewsets.ModelViewSet):
    """ViewSet for Comment model"""
    queryset = Comment.objects.all()
    serializer_class = CommentSerializer
    permission_classes = [IsAuthenticated]
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ReviewViewSet(viewsets.ModelViewSet):
    """ViewSet for Review model"""
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer
    permission_classes = [IsAuthenticated]
    
    def perform_create(self, serializer):
        serializer.save(reviewer=self.request.user)


class CollectionViewSet(viewsets.ModelViewSet):
    """ViewSet for Collection model"""
    queryset = Collection.objects.all()
    serializer_class = CollectionSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Collection.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class SavedPublicationViewSet(viewsets.ModelViewSet):
    """ViewSet for SavedPublication model"""
    queryset = SavedPublication.objects.all()
    serializer_class = SavedPublicationSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return SavedPublication.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    @action(detail=True, methods=['patch'])
    def assign_collection(self, request, pk=None):
        """Assign saved publication to a collection"""
        saved_pub = self.get_object()
        collection_id = request.data.get('collection_id')
        
        if collection_id:
            try:
                collection = Collection.objects.get(id=collection_id, user=request.user)
                saved_pub.collection = collection
                saved_pub.save()
                return Response({'message': 'Publication assigned to collection'})
            except Collection.DoesNotExist:
                return Response({'error': 'Collection not found'}, status=404)
        else:
            saved_pub.collection = None
            saved_pub.save()
            return Response({'message': 'Publication removed from collection'})


class NotificationViewSet(viewsets.ModelViewSet):
    """ViewSet for Notification model"""
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)
    
    @action(detail=False, methods=['post'])
    def mark_all_read(self, request):
        """Mark all notifications as read"""
        Notification.objects.filter(user=request.user, is_read=False).update(is_read=True)
        return Response({'message': 'All notifications marked as read'})


class ReportViewSet(viewsets.ModelViewSet):
    """ViewSet for Report model"""
    queryset = Report.objects.all()
    serializer_class = ReportSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        if self.request.user.is_staff:
            return Report.objects.all()
        return Report.objects.filter(reporter=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(reporter=self.request.user)
