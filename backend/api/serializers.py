from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import (
    Group, GroupMembership, Publication, CoAuthor, Comment, 
    Review, SavedPublication, Collection, Follow, Notification, Report
)

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model"""
    password = serializers.CharField(write_only=True, required=False)
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'first_name', 'last_name', 
                  'bio', 'affiliation', 'research_interests', 'profile_picture', 
                  'role', 'is_verified', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at', 'is_verified']
    
    def create(self, validated_data):
        password = validated_data.pop('password', None)
        user = User.objects.create(**validated_data)
        if password:
            user.set_password(password)
            user.save()
        return user
    
    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if password:
            instance.set_password(password)
        instance.save()
        return instance


class UserPublicSerializer(serializers.ModelSerializer):
    """Public user serializer with limited fields"""
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'bio', 
                  'affiliation', 'research_interests', 'profile_picture', 'role']


class CoAuthorSerializer(serializers.ModelSerializer):
    """Serializer for CoAuthor model"""
    class Meta:
        model = CoAuthor
        fields = ['id', 'publication', 'user', 'name', 'email', 'affiliation', 'order']


class CommentSerializer(serializers.ModelSerializer):
    """Serializer for Comment model"""
    user = UserPublicSerializer(read_only=True)
    replies = serializers.SerializerMethodField()
    
    class Meta:
        model = Comment
        fields = ['id', 'publication', 'user', 'parent_comment', 'content', 
                  'created_at', 'updated_at', 'replies']
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_replies(self, obj):
        if obj.replies.exists():
            return CommentSerializer(obj.replies.all(), many=True).data
        return []


class ReviewSerializer(serializers.ModelSerializer):
    """Serializer for Review model"""
    reviewer = UserPublicSerializer(read_only=True)
    
    class Meta:
        model = Review
        fields = ['id', 'publication', 'reviewer', 'rating', 'content', 
                  'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class PublicationSerializer(serializers.ModelSerializer):
    """Serializer for Publication model"""
    author = UserPublicSerializer(read_only=True)
    co_authors = CoAuthorSerializer(many=True, read_only=True)
    comments_count = serializers.SerializerMethodField()
    reviews_count = serializers.SerializerMethodField()
    average_rating = serializers.SerializerMethodField()
    
    class Meta:
        model = Publication
        fields = ['id', 'title', 'abstract', 'content', 'keywords', 'doi', 
                  'file_url', 'file_upload', 'publication_date', 'status', 
                  'views_count', 'downloads_count', 'author', 'group', 
                  'co_authors', 'comments_count', 'reviews_count', 'average_rating',
                  'created_at', 'updated_at']
        read_only_fields = ['id', 'views_count', 'downloads_count', 'created_at', 'updated_at']
    
    def get_comments_count(self, obj):
        return obj.comments.count()
    
    def get_reviews_count(self, obj):
        return obj.reviews.count()
    
    def get_average_rating(self, obj):
        reviews = obj.reviews.all()
        if reviews.exists():
            return sum(r.rating for r in reviews) / reviews.count()
        return None


class GroupMembershipSerializer(serializers.ModelSerializer):
    """Serializer for GroupMembership model"""
    user = UserPublicSerializer(read_only=True)
    
    class Meta:
        model = GroupMembership
        fields = ['id', 'user', 'group', 'role', 'status', 'joined_at']
        read_only_fields = ['id', 'joined_at']


class GroupSerializer(serializers.ModelSerializer):
    """Serializer for Group model"""
    created_by = UserPublicSerializer(read_only=True)
    members_count = serializers.SerializerMethodField()
    publications_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Group
        fields = ['id', 'name', 'description', 'field_of_study', 'cover_image', 
                  'is_private', 'created_by', 'members_count', 'publications_count',
                  'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_members_count(self, obj):
        return obj.memberships.filter(status='accepted').count()
    
    def get_publications_count(self, obj):
        return obj.publications.count()


class CollectionSerializer(serializers.ModelSerializer):
    """Serializer for Collection model"""
    saved_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Collection
        fields = ['id', 'name', 'description', 'saved_count', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_saved_count(self, obj):
        return obj.saved_items.count()


class SavedPublicationSerializer(serializers.ModelSerializer):
    """Serializer for SavedPublication model"""
    publication = PublicationSerializer(read_only=True)
    collection = CollectionSerializer(read_only=True)
    
    class Meta:
        model = SavedPublication
        fields = ['id', 'user', 'publication', 'collection', 'saved_at']
        read_only_fields = ['id', 'saved_at']


class FollowSerializer(serializers.ModelSerializer):
    """Serializer for Follow model"""
    follower = UserPublicSerializer(read_only=True)
    following = UserPublicSerializer(read_only=True)
    
    class Meta:
        model = Follow
        fields = ['id', 'follower', 'following', 'created_at']
        read_only_fields = ['id', 'created_at']


class NotificationSerializer(serializers.ModelSerializer):
    """Serializer for Notification model"""
    class Meta:
        model = Notification
        fields = ['id', 'user', 'type', 'title', 'message', 'link', 
                  'is_read', 'created_at']
        read_only_fields = ['id', 'created_at']


class ReportSerializer(serializers.ModelSerializer):
    """Serializer for Report model"""
    reporter = UserPublicSerializer(read_only=True)
    reviewed_by = UserPublicSerializer(read_only=True)
    
    class Meta:
        model = Report
        fields = ['id', 'reporter', 'type', 'reported_item_id', 'reason', 
                  'status', 'reviewed_by', 'resolution_notes', 
                  'created_at', 'resolved_at']
        read_only_fields = ['id', 'created_at']
