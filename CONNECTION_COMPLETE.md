# 🎉 Frontend-Backend Connection Complete!

## ✅ Status: CONNECTED

Both servers are running and connected:
- **Frontend (Next.js)**: http://localhost:3000 ✓
- **Backend (Django)**: http://localhost:8000 ✓

---

## 🔗 What Has Been Connected

### 1. **Authentication System** ✅
- NextAuth.js configured to use Django backend
- JWT token authentication working
- Login endpoint: `/api/auth/login/`
- Register endpoint: `/api/auth/register/`
- Token refresh: `/api/auth/token/refresh/`

### 2. **API Communication** ✅
- Complete API client created (`lib/api.ts`)
- Custom React hook created (`lib/useAPI.ts`)
- All Django REST API endpoints accessible from frontend
- CORS properly configured

### 3. **Environment Configuration** ✅
- `.env.local` configured with backend URL
- CORS headers set up in Django
- Proxy configuration in Next.js

### 4. **Test Page** ✅
- Connection test page: http://localhost:3000/test-connection
- Tests all major endpoints
- Shows connection status in real-time

---

## 🚀 Quick Start

### Access the Applications

1. **Frontend**: http://localhost:3000
2. **Backend Admin**: http://localhost:8000/admin/
3. **Backend API**: http://localhost:8000/api/
4. **Test Connection**: http://localhost:3000/test-connection

### Create Admin User (First Time Setup)

```bash
cd "d:\Year3_semester1\WCT II\Mid-term_backend\backend"
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py createsuperuser
```

Follow prompts to create username, email, and password.

---

## 📝 How to Use the API in Frontend

### Example 1: Fetch Publications

```typescript
'use client';

import { useAPI } from '@/lib/useAPI';
import { useEffect, useState } from 'react';

export default function PublicationsPage() {
  const api = useAPI();
  const [publications, setPublications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPublications() {
      try {
        const data = await api.getPublications();
        setPublications(data.results || data);
      } catch (error) {
        console.error('Error loading publications:', error);
      } finally {
        setLoading(false);
      }
    }
    loadPublications();
  }, [api]);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1>Publications</h1>
      {publications.map((pub: any) => (
        <div key={pub.id}>
          <h2>{pub.title}</h2>
          <p>{pub.abstract}</p>
        </div>
      ))}
    </div>
  );
}
```

### Example 2: Create a Publication (Authenticated)

```typescript
'use client';

import { useAPI } from '@/lib/useAPI';
import { useState } from 'react';

export default function CreatePublicationForm() {
  const api = useAPI();
  const [title, setTitle] = useState('');
  const [abstract, setAbstract] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!api.isAuthenticated) {
      alert('Please login first');
      return;
    }

    try {
      const publication = await api.createPublication({
        title,
        abstract,
        status: 'draft'
      });
      alert('Publication created successfully!');
      console.log(publication);
    } catch (error) {
      console.error('Error creating publication:', error);
      alert('Failed to create publication');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        placeholder="Abstract"
        value={abstract}
        onChange={(e) => setAbstract(e.target.value)}
      />
      <button type="submit">Create Publication</button>
    </form>
  );
}
```

### Example 3: Login with NextAuth

```typescript
'use client';

import { signIn, signOut, useSession } from 'next-auth/react';
import { useState } from 'react';

export default function LoginForm() {
  const { data: session, status } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = await signIn('credentials', {
      email,
      password,
      redirect: false
    });

    if (result?.ok) {
      alert('Logged in successfully!');
    } else {
      alert('Login failed');
    }
  };

  if (status === 'authenticated') {
    return (
      <div>
        <p>Logged in as: {session.user?.email}</p>
        <button onClick={() => signOut()}>Logout</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleLogin}>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button type="submit">Login</button>
    </form>
  );
}
```

---

## 📚 Available API Functions

All available through the `useAPI()` hook:

### Authentication
- `login(email, password)` - Login user
- `register(data)` - Register new user
- `getProfile()` - Get current user profile

### Publications
- `getPublications(params?)` - List/search publications
- `getPublication(id)` - Get single publication
- `createPublication(data)` - Create new publication
- `updatePublication(id, data)` - Update publication
- `deletePublication(id)` - Delete publication
- `incrementViews(id)` - Increment view count
- `incrementDownloads(id)` - Increment download count

### Groups
- `getGroups()` - List all groups
- `getGroup(id)` - Get single group
- `createGroup(data)` - Create new group
- `joinGroup(id)` - Join a group
- `leaveGroup(id)` - Leave a group
- `getGroupMembers(id)` - Get group members
- `getGroupPublications(id)` - Get group publications

### Comments & Reviews
- `createComment(data)` - Add comment to publication
- `createReview(data)` - Add review/rating to publication
- `updateComment(id, content)` - Update comment
- `deleteComment(id)` - Delete comment

### User Actions
- `followUser(id)` - Follow a user
- `unfollowUser(id)` - Unfollow a user
- `getUserPublications(id)` - Get user's publications
- `getUserGroups(id)` - Get user's groups

### Saved & Notifications
- `getSavedPublications()` - Get saved publications
- `savePublication(id)` - Save a publication
- `getNotifications()` - Get notifications
- `markAllNotificationsAsRead()` - Mark all notifications as read

---

## 🧪 Testing the Connection

### Method 1: Use the Test Page
Visit: http://localhost:3000/test-connection

This page automatically tests:
- Backend availability
- Publications endpoint
- Groups endpoint
- Users endpoint (protected)
- Registration endpoint
- Login endpoint

### Method 2: Manual API Test (PowerShell)

```powershell
# Test publications endpoint
Invoke-RestMethod -Uri "http://localhost:8000/api/publications/" -Method GET

# Test groups endpoint
Invoke-RestMethod -Uri "http://localhost:8000/api/groups/" -Method GET

# Test registration
$body = @{
    username = "testuser"
    email = "test@example.com"
    password = "testpass123"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8000/api/auth/register/" -Method POST -Body $body -ContentType "application/json"
```

### Method 3: Browser DevTools
1. Open http://localhost:3000
2. Open DevTools (F12)
3. Go to Network tab
4. Navigate around the site
5. See API calls to `localhost:8000`

---

## 📁 Files Created/Modified

### Frontend Files Created:
- ✅ `/lib/api.ts` - Complete API client
- ✅ `/lib/useAPI.ts` - React hook for API usage
- ✅ `/app/test-connection/page.tsx` - Connection test page
- ✅ `/BACKEND_CONNECTION.md` - Complete connection documentation

### Frontend Files Modified:
- ✅ `/app/api/auth/register/route.ts` - Updated to match Django backend
- ✅ `/.env.local` - Environment variables configured

### Backend Files:
- ✅ Complete Django REST API backend in `/backend/` directory
- ✅ Models, serializers, views, and URLs configured
- ✅ CORS and JWT authentication set up

---

## 🎯 Next Steps

1. **Create an admin user** to access Django admin panel
2. **Test the connection** at http://localhost:3000/test-connection
3. **Start building features** using the `useAPI()` hook
4. **Add sample data** through Django admin
5. **Integrate API calls** into existing frontend pages

---

## 📞 Support & Documentation

- **Backend API Docs**: http://localhost:8000/api/ (browsable API)
- **Django Admin**: http://localhost:8000/admin/
- **Connection Guide**: `/research_hub/BACKEND_CONNECTION.md`
- **Backend README**: `/backend/README.md`
- **Quick Start**: `/QUICKSTART.md`

---

## ✨ Features Working

✅ User authentication (JWT)
✅ User registration
✅ Publications CRUD
✅ Groups management
✅ Comments system
✅ Reviews and ratings
✅ Follow/unfollow users
✅ Save publications
✅ Notifications
✅ Content moderation
✅ Admin dashboard
✅ CORS configured
✅ File uploads ready
✅ Search functionality

---

**🎉 Everything is connected and ready to use!**

Both servers are running:
- Frontend: http://localhost:3000
- Backend: http://localhost:8000

Start testing at: http://localhost:3000/test-connection
