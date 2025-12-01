# Research Hub Backend

Django REST API backend for the Research Hub platform.

## Features

- **User Authentication**: JWT-based authentication with login, register, and token refresh
- **User Management**: Custom user model with profiles, roles, and verification
- **Publications**: Create, read, update, delete research publications with file uploads
- **Groups**: Research groups with membership management and roles
- **Comments & Reviews**: Threaded comments and 5-star reviews on publications
- **Social Features**: Follow users, save publications, notifications
- **Admin Dashboard**: Full Django admin interface for content management
- **Reports**: Content moderation system

## Technology Stack

- **Framework**: Django 5.1
- **API**: Django REST Framework 3.15
- **Authentication**: Simple JWT
- **Database**: SQLite (development) - easily switchable to PostgreSQL/MySQL
- **CORS**: django-cors-headers for frontend integration

## Installation

### Prerequisites

- Python 3.12+
- pip

### Setup

1. **Install dependencies**:
```bash
pip install -r requirements.txt
```

2. **Apply migrations**:
```bash
python manage.py migrate
```

3. **Create superuser** (for admin access):
```bash
python manage.py createsuperuser
```

4. **Run development server**:
```bash
python manage.py runserver
```

The API will be available at `http://localhost:8000/`

## API Endpoints

### Authentication
- `POST /api/auth/register/` - Register new user
- `POST /api/auth/login/` - Login user
- `POST /api/auth/token/refresh/` - Refresh access token
- `GET /api/profile/` - Get current user profile

### Resources
All resources support standard REST operations (GET, POST, PUT, PATCH, DELETE):

- `/api/users/` - User management
- `/api/publications/` - Research publications
- `/api/groups/` - Research groups
- `/api/comments/` - Comments on publications
- `/api/reviews/` - Publication reviews
- `/api/saved/` - Saved publications
- `/api/notifications/` - User notifications
- `/api/reports/` - Content reports

### Custom Actions

**Publications**:
- `POST /api/publications/{id}/increment_views/` - Increment view count
- `POST /api/publications/{id}/increment_downloads/` - Increment download count
- `GET /api/publications/{id}/comments/` - Get publication comments
- `GET /api/publications/{id}/reviews/` - Get publication reviews

**Groups**:
- `GET /api/groups/{id}/members/` - Get group members
- `POST /api/groups/{id}/join/` - Request to join group
- `POST /api/groups/{id}/leave/` - Leave group
- `GET /api/groups/{id}/publications/` - Get group publications

**Users**:
- `GET /api/users/{id}/publications/` - Get user publications
- `GET /api/users/{id}/groups/` - Get user groups
- `POST /api/users/{id}/follow/` - Follow user
- `POST /api/users/{id}/unfollow/` - Unfollow user

## Database Models

- **User**: Extended Django user with research profile
- **Publication**: Research papers with metadata, files, and statistics
- **Group**: Research communities with privacy settings
- **GroupMembership**: User-group relationships with roles
- **Comment**: Threaded comments on publications
- **Review**: 5-star ratings with text reviews
- **CoAuthor**: Publication co-authors (registered or external)
- **SavedPublication**: User's bookmarked publications
- **Follow**: User follow relationships
- **Notification**: System notifications
- **Report**: Content moderation reports

## Admin Interface

Access the Django admin at `http://localhost:8000/admin/` after creating a superuser.

## Configuration

Key settings in `research_hub_backend/settings.py`:

- **CORS**: Configured for `localhost:3000` and `localhost:3001`
- **JWT Tokens**: 1-hour access, 7-day refresh
- **Pagination**: 20 items per page
- **Media Files**: Stored in `media/` directory

## Development

### Create new migrations
```bash
python manage.py makemigrations
```

### Apply migrations
```bash
python manage.py migrate
```

### Run tests
```bash
python manage.py test
```

### Create superuser
```bash
python manage.py createsuperuser
```

## Production Considerations

Before deploying to production:

1. Change `SECRET_KEY` in settings.py
2. Set `DEBUG = False`
3. Configure `ALLOWED_HOSTS`
4. Use PostgreSQL or MySQL instead of SQLite
5. Configure proper CORS origins
6. Set up static/media file serving (e.g., AWS S3)
7. Use environment variables for sensitive settings
8. Enable HTTPS
9. Configure proper logging

## Frontend Integration

The backend is configured to work with the Next.js frontend at `localhost:3000`. Update CORS settings if your frontend runs on a different port or domain.

## License

This project is part of the Research Hub platform.
