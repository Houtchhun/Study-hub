from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import (
    User, Group, GroupMembership, Publication, CoAuthor,
    Comment, Review, SavedPublication, Collection, Follow, Notification, Report, PhoneOTP
)


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['username', 'email', 'role', 'is_verified', 'is_staff', 'created_at']
    list_filter = ['role', 'is_verified', 'is_staff', 'is_superuser']
    search_fields = ['username', 'email', 'first_name', 'last_name']
    ordering = ['-created_at']
    
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Additional Info', {
            'fields': ('bio', 'affiliation', 'research_interests', 'profile_picture', 'role', 'is_verified')
        }),
    )


@admin.register(Group)
class GroupAdmin(admin.ModelAdmin):
    list_display = ['name', 'field_of_study', 'is_private', 'created_by', 'created_at']
    list_filter = ['is_private', 'created_at']
    search_fields = ['name', 'description', 'field_of_study']
    ordering = ['-created_at']


@admin.register(GroupMembership)
class GroupMembershipAdmin(admin.ModelAdmin):
    list_display = ['user', 'group', 'role', 'status', 'joined_at']
    list_filter = ['role', 'status', 'joined_at']
    search_fields = ['user__username', 'group__name']


@admin.register(Publication)
class PublicationAdmin(admin.ModelAdmin):
    list_display = ['title', 'author', 'status', 'views_count', 'downloads_count', 'created_at']
    list_filter = ['status', 'created_at', 'publication_date']
    search_fields = ['title', 'abstract', 'keywords', 'author__username']
    ordering = ['-created_at']


@admin.register(CoAuthor)
class CoAuthorAdmin(admin.ModelAdmin):
    list_display = ['name', 'email', 'publication', 'order']
    search_fields = ['name', 'email', 'publication__title']


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ['user', 'publication', 'parent_comment', 'created_at']
    list_filter = ['created_at']
    search_fields = ['content', 'user__username', 'publication__title']
    ordering = ['-created_at']


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ['reviewer', 'publication', 'rating', 'created_at']
    list_filter = ['rating', 'created_at']
    search_fields = ['content', 'reviewer__username', 'publication__title']
    ordering = ['-created_at']


@admin.register(SavedPublication)
class SavedPublicationAdmin(admin.ModelAdmin):
    list_display = ['user', 'publication', 'collection', 'saved_at']
    list_filter = ['saved_at', 'collection']
    search_fields = ['user__username', 'publication__title']


@admin.register(Collection)
class CollectionAdmin(admin.ModelAdmin):
    list_display = ['name', 'user', 'created_at', 'updated_at']
    list_filter = ['created_at']
    search_fields = ['name', 'description', 'user__username']
    ordering = ['-created_at']


@admin.register(Follow)
class FollowAdmin(admin.ModelAdmin):
    list_display = ['follower', 'following', 'created_at']
    list_filter = ['created_at']
    search_fields = ['follower__username', 'following__username']


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ['user', 'type', 'title', 'is_read', 'created_at']
    list_filter = ['type', 'is_read', 'created_at']
    search_fields = ['user__username', 'title', 'message']
    ordering = ['-created_at']


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ['reporter', 'type', 'status', 'reviewed_by', 'created_at']
    list_filter = ['type', 'status', 'created_at']
    search_fields = ['reporter__username', 'reason']
    ordering = ['-created_at']


@admin.register(PhoneOTP)
class PhoneOTPAdmin(admin.ModelAdmin):
    list_display = ['phone_number', 'otp', 'is_verified', 'created_at']
    list_filter = ['is_verified', 'created_at']
    search_fields = ['phone_number']
    ordering = ['-created_at']
    readonly_fields = ['created_at']
