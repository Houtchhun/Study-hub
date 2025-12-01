# Frontend-Backend Connection Guide

## ✅ Connection Status

The Next.js frontend is now fully connected to the Django REST API backend!

### Running Services
- **Frontend**: http://localhost:3000 (Next.js)
- **Backend**: http://localhost:8000 (Django REST API)
- **Test Page**: http://localhost:3000/test-connection

## 🔧 Configuration

### Environment Variables (.env.local)
```env
NEXTAUTH_SECRET=your-secret-key-here-change-this-in-production
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

### CORS Configuration (Backend)
The Django backend is configured to accept requests from:
- http://localhost:3000
- http://localhost:3001
- http://127.0.0.1:3000
- http://127.0.0.1:3001

## 📚 API Usage

### Method 1: Using the useAPI Hook (Recommended)

```typescript
'use client';

import { useAPI } from '@/lib/useAPI';
import { useEffect, useState } from 'react';

export default function MyComponent() {
  const api = useAPI();
  const [publications, setPublications] = useState([]);

  useEffect(() => {
    async function loadPublications() {
      try {
        const data = await api.getPublications();
        setPublications(data.results || data);
      } catch (error) {
        console.error('Failed to load publications:', error);
      }
    }
    loadPublications();
  }, [api]);

  return (
    <div>
      {publications.map(pub => (
        <div key={pub.id}>{pub.title}</div>
      ))}
    </div>
  );
}
```

### Method 2: Direct API Calls

```typescript
import api from '@/lib/api';

// Public endpoints (no auth required)
const publications = await api.publication.getPublications();
const groups = await api.group.getGroups();

// Authenticated endpoints (requires token)
const token = 'your-jwt-token';
const profile = await api.auth.getProfile(token);
const userPublications = await api.publication.createPublication(data, token);
```

### Method 3: Using NextAuth Session

```typescript
'use client';

import { useSession } from 'next-auth/react';

export default function MyComponent() {
  const { data: session } = useSession();
  const token = session?.accessToken;

  const handleAction = async () => {
    if (!token) {
      console.error('Not authenticated');
      return;
    }

    const response = await fetch('/api/publications/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ /* data */ })
    });
  };
}
```

## 🔐 Authentication Flow

### 1. Register New User

```typescript
import api from '@/lib/api';

const registerUser = async () => {
  try {
    const response = await api.auth.register({
      email: 'user@example.com',
      username: 'username',
      password: 'password123',
      first_name: 'John',
      last_name: 'Doe'
    });
    
    console.log('User registered:', response.user);
    console.log('Access token:', response.access);
    console.log('Refresh token:', response.refresh);
  } catch (error) {
    console.error('Registration failed:', error);
  }
};
```

### 2. Login User

```typescript
import api from '@/lib/api';

const loginUser = async () => {
  try {
    const response = await api.auth.login('user@example.com', 'password123');
    
    console.log('Logged in:', response.user);
    console.log('Access token:', response.access);
    console.log('Refresh token:', response.refresh);
    
    // Store tokens (NextAuth handles this automatically)
  } catch (error) {
    console.error('Login failed:', error);
  }
};
```

### 3. Using NextAuth for Authentication

The frontend already uses NextAuth which automatically handles:
- Login/logout
- Session management
- Token storage
- Token refresh

```typescript
import { signIn, signOut, useSession } from 'next-auth/react';

// Login
await signIn('credentials', {
  email: 'user@example.com',
  password: 'password123',
  redirect: false
});

// Logout
await signOut();

// Get session
const { data: session, status } = useSession();
const isAuthenticated = status === 'authenticated';
const token = session?.accessToken;
```

## 📋 Common API Operations

### Publications

```typescript
const api = useAPI();

// List all publications
const publications = await api.getPublications();

// Search publications
const results = await api.getPublications({ search: 'machine learning' });

// Get single publication
const publication = await api.getPublication('1');

// Create publication (requires auth)
const newPub = await api.createPublication({
  title: 'My Research Paper',
  abstract: 'This paper discusses...',
  keywords: 'AI, ML, Deep Learning',
  status: 'published'
});

// Update publication (requires auth)
await api.updatePublication('1', { title: 'Updated Title' });

// Delete publication (requires auth)
await api.deletePublication('1');

// Increment views
await api.incrementViews('1');

// Get comments
const comments = await api.getPublicationComments('1');

// Get reviews
const reviews = await api.getPublicationReviews('1');
```

### Groups

```typescript
const api = useAPI();

// List groups
const groups = await api.getGroups();

// Get group details
const group = await api.getGroup('1');

// Create group (requires auth)
const newGroup = await api.createGroup({
  name: 'AI Research Group',
  description: 'A group for AI researchers',
  field_of_study: 'Artificial Intelligence',
  is_private: false
});

// Join group (requires auth)
await api.joinGroup('1');

// Leave group (requires auth)
await api.leaveGroup('1');

// Get group members
const members = await api.getGroupMembers('1');

// Get group publications
const publications = await api.getGroupPublications('1');
```

### Comments & Reviews

```typescript
const api = useAPI();

// Add comment (requires auth)
await api.createComment({
  publication: '1',
  content: 'Great paper!'
});

// Add reply (requires auth)
await api.createComment({
  publication: '1',
  parent_comment: '5',
  content: 'I agree!'
});

// Add review (requires auth)
await api.createReview({
  publication: '1',
  rating: 5,
  content: 'Excellent research!'
});
```

### User Actions

```typescript
const api = useAPI();

// Get user profile (requires auth)
const profile = await api.getProfile();

// Update profile (requires auth)
await api.updateUser(userId, {
  bio: 'Updated bio',
  research_interests: 'AI, ML, NLP'
});

// Follow user (requires auth)
await api.followUser('2');

// Unfollow user (requires auth)
await api.unfollowUser('2');

// Get user's publications
const publications = await api.getUserPublications('1');

// Get user's groups
const groups = await api.getUserGroups('1');
```

### Saved Publications

```typescript
const api = useAPI();

// Get saved publications (requires auth)
const saved = await api.getSavedPublications();

// Save publication (requires auth)
await api.savePublication('1');

// Unsave publication (requires auth)
await api.unsavePublication('savedId');
```

### Notifications

```typescript
const api = useAPI();

// Get notifications (requires auth)
const notifications = await api.getNotifications();

// Mark as read (requires auth)
await api.markNotificationAsRead('1');

// Mark all as read (requires auth)
await api.markAllNotificationsAsRead();
```

## 🧪 Testing the Connection

1. **Visit the test page**: http://localhost:3000/test-connection

2. **Run manual tests**:
   - Click "Retest Connection" to verify backend is accessible
   - Click "Test Registration" to create a test user
   - Click "Test Login" to test authentication

3. **Check the results**: The page will show success/error for each endpoint

## 🔍 Debugging

### Backend not responding
1. Check if Django server is running: http://localhost:8000/api/
2. Check CORS settings in `backend/research_hub_backend/settings.py`
3. Check `NEXT_PUBLIC_API_BASE_URL` in `.env.local`

### Authentication issues
1. Verify `NEXTAUTH_SECRET` is set in `.env.local`
2. Check token in browser DevTools → Application → Cookies
3. Test login directly: http://localhost:8000/api/auth/login/

### CORS errors
1. Ensure Django backend includes `corsheaders` in `INSTALLED_APPS`
2. Verify `CORS_ALLOWED_ORIGINS` includes frontend URL
3. Check browser console for specific CORS errors

## 📦 Available API Modules

All modules are available through the `useAPI()` hook:

- ✅ **auth**: login, register, getProfile, refreshToken
- ✅ **user**: getUsers, getUser, updateUser, follow/unfollow
- ✅ **publication**: CRUD operations, search, increment views/downloads
- ✅ **group**: CRUD operations, join/leave, get members
- ✅ **comment**: Create, update, delete comments
- ✅ **review**: Create, update, delete reviews
- ✅ **saved**: Save/unsave publications
- ✅ **notification**: Get notifications, mark as read
- ✅ **report**: Create and view reports

## 🚀 Next Steps

1. **Test the connection**: Visit http://localhost:3000/test-connection
2. **Create a superuser**: Run `python manage.py createsuperuser` in backend
3. **Try the API**: Use the admin panel at http://localhost:8000/admin/
4. **Integrate in pages**: Use `useAPI()` hook in your components

## 📖 Documentation Links

- Backend API: http://localhost:8000/api/
- Django Admin: http://localhost:8000/admin/
- Backend README: `/backend/README.md`
- Quick Start Guide: `/QUICKSTART.md`
