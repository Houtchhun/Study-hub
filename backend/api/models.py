from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone
from phonenumber_field.modelfields import PhoneNumberField
import random
import string


class User(AbstractUser):
    """Custom user model with additional fields"""
    ROLE_CHOICES = [
        ('researcher', 'Researcher'),
        ('student', 'Student'),
        ('professor', 'Professor'),
        ('admin', 'Admin'),
    ]
    
    email = models.EmailField(unique=True, blank=True, null=True)
    phone_number = PhoneNumberField(unique=True, blank=True, null=True)
    bio = models.TextField(blank=True, null=True)
    affiliation = models.CharField(max_length=255, blank=True, null=True)
    research_interests = models.TextField(blank=True, null=True)
    profile_picture = models.ImageField(upload_to='profile_pictures/', blank=True, null=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='researcher')
    is_verified = models.BooleanField(default=False)
    phone_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    class Meta:
        db_table = 'users'

    def __str__(self):
        return f"{self.username} ({self.email or self.phone_number})"


class PhoneOTP(models.Model):
    """Model to store OTP codes for phone verification"""
    phone_number = PhoneNumberField()
    otp = models.CharField(max_length=6)
    created_at = models.DateTimeField(default=timezone.now)
    is_verified = models.BooleanField(default=False)
    
    class Meta:
        db_table = 'phone_otps'
        ordering = ['-created_at']
    
    @staticmethod
    def generate_otp():
        return ''.join(random.choices(string.digits, k=6))
    
    def is_expired(self):
        from django.conf import settings
        expiry_time = self.created_at + timezone.timedelta(minutes=settings.OTP_EXPIRY_MINUTES)
        return timezone.now() > expiry_time
    
    def __str__(self):
        return f"OTP for {self.phone_number}: {self.otp}"


class Group(models.Model):
    """Research group model"""
    name = models.CharField(max_length=255, unique=True)
    description = models.TextField(blank=True, null=True)
    field_of_study = models.CharField(max_length=255, blank=True, null=True)
    cover_image = models.ImageField(upload_to='group_covers/', blank=True, null=True)
    is_private = models.BooleanField(default=False)
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='created_groups')
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'groups'

    def __str__(self):
        return self.name


class GroupMembership(models.Model):
    """Group membership with roles"""
    ROLE_CHOICES = [
        ('admin', 'Admin'),
        ('moderator', 'Moderator'),
        ('member', 'Member'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('rejected', 'Rejected'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='group_memberships')
    group = models.ForeignKey(Group, on_delete=models.CASCADE, related_name='memberships')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='member')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    joined_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = 'group_memberships'
        unique_together = ('user', 'group')

    def __str__(self):
        return f"{self.user.username} - {self.group.name} ({self.role})"


class Publication(models.Model):
    """Research publication model"""
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('under_review', 'Under Review'),
        ('published', 'Published'),
        ('rejected', 'Rejected'),
    ]

    title = models.CharField(max_length=500)
    abstract = models.TextField()
    content = models.TextField(blank=True, null=True)
    keywords = models.CharField(max_length=500, blank=True, null=True)
    doi = models.CharField(max_length=255, blank=True, null=True, unique=True)
    file_url = models.URLField(blank=True, null=True)
    file_upload = models.FileField(upload_to='publications/', blank=True, null=True)
    publication_date = models.DateField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    views_count = models.IntegerField(default=0)
    downloads_count = models.IntegerField(default=0)
    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name='publications')
    group = models.ForeignKey(Group, on_delete=models.SET_NULL, null=True, blank=True, related_name='publications')
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'publications'
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class CoAuthor(models.Model):
    """Co-authors for publications"""
    publication = models.ForeignKey(Publication, on_delete=models.CASCADE, related_name='co_authors')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='co_authored_publications', null=True, blank=True)
    name = models.CharField(max_length=255)  # For external authors
    email = models.EmailField(blank=True, null=True)
    affiliation = models.CharField(max_length=255, blank=True, null=True)
    order = models.IntegerField(default=0)

    class Meta:
        db_table = 'co_authors'
        ordering = ['order']

    def __str__(self):
        return f"{self.name} - {self.publication.title}"


class Comment(models.Model):
    """Comments on publications"""
    publication = models.ForeignKey(Publication, on_delete=models.CASCADE, related_name='comments')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='comments')
    parent_comment = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True, related_name='replies')
    content = models.TextField()
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'comments'
        ordering = ['created_at']

    def __str__(self):
        return f"Comment by {self.user.username} on {self.publication.title}"


class Review(models.Model):
    """Reviews and ratings for publications"""
    publication = models.ForeignKey(Publication, on_delete=models.CASCADE, related_name='reviews')
    reviewer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reviews')
    rating = models.IntegerField(choices=[(i, i) for i in range(1, 6)])  # 1-5 stars
    content = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'reviews'
        unique_together = ('publication', 'reviewer')

    def __str__(self):
        return f"Review by {self.reviewer.username} - {self.rating} stars"


class SavedPublication(models.Model):
    """User's saved publications"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='saved_publications')
    publication = models.ForeignKey(Publication, on_delete=models.CASCADE, related_name='saved_by')
    saved_at = models.DateTimeField(default=timezone.now)
    collection = models.ForeignKey('Collection', on_delete=models.SET_NULL, null=True, blank=True, related_name='saved_items')

    class Meta:
        db_table = 'saved_publications'
        unique_together = ('user', 'publication')

    def __str__(self):
        return f"{self.user.username} saved {self.publication.title}"


class Collection(models.Model):
    """User's collections for organizing saved publications"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='collections')
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'collections'
        unique_together = ('user', 'name')
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username}'s collection: {self.name}"


class Follow(models.Model):
    """User follow relationships"""
    follower = models.ForeignKey(User, on_delete=models.CASCADE, related_name='following')
    following = models.ForeignKey(User, on_delete=models.CASCADE, related_name='followers')
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = 'follows'
        unique_together = ('follower', 'following')

    def __str__(self):
        return f"{self.follower.username} follows {self.following.username}"


class Notification(models.Model):
    """User notifications"""
    TYPE_CHOICES = [
        ('comment', 'Comment'),
        ('review', 'Review'),
        ('follow', 'Follow'),
        ('group_invite', 'Group Invite'),
        ('publication', 'Publication'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    title = models.CharField(max_length=255)
    message = models.TextField()
    link = models.URLField(blank=True, null=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = 'notifications'
        ordering = ['-created_at']

    def __str__(self):
        return f"Notification for {self.user.username}: {self.title}"


class Report(models.Model):
    """Reports for content moderation"""
    TYPE_CHOICES = [
        ('publication', 'Publication'),
        ('comment', 'Comment'),
        ('user', 'User'),
        ('group', 'Group'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('reviewed', 'Reviewed'),
        ('resolved', 'Resolved'),
        ('dismissed', 'Dismissed'),
    ]

    reporter = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reports_made')
    type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    reported_item_id = models.IntegerField()  # Generic ID for reported item
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    reviewed_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='reports_reviewed')
    resolution_notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(default=timezone.now)
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'reports'
        ordering = ['-created_at']

    def __str__(self):
        return f"Report by {self.reporter.username} - {self.type}"
