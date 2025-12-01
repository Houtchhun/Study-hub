# Frontend-Backend API Connections

## ✅ Connected Pages

### 1. **Authentication (`app/auth/page.tsx`)**
**Status:** ✅ Already Connected

**Backend Endpoints:**
- `POST /api/auth/register/` - User registration
- `POST /api/auth/login/` - User login (via NextAuth)

**Features:**
- Login with email/password
- Registration with email, phone, password
- Social login (Google, GitHub)
- NextAuth JWT token management
- Automatic redirect after login

---

### 2. **Dashboard (`app/dashboard/page.tsx`)**
**Status:** ✅ Already Connected

**Backend Endpoints:**
- `GET /api/auth/user-search/?email={email}` - Get user by email
- `GET /api/profile/` - Get current user profile

**Features:**
- Displays NextAuth session data
- Fetches Django backend user profile
- Shows connection status with backend
- Error handling for backend unavailability

---

### 3. **Feed Page (`app/feed/page.tsx`)**
**Status:** ✅ Newly Connected

**Backend Endpoints:**
- `GET /api/publications/` - Get all publications

**Features:**
- Lists all publications from backend
- Shows authors, abstract, comments count
- Loading state with spinner
- Error handling with retry message
- Empty state with "Publish Research" CTA
- Links to individual paper pages
- Real-time comment counts

**API Functions Used:**
```typescript
import { publicationAPI } from "@/lib/api"
const data = await publicationAPI.getPublications(session?.accessToken)
```

---

### 4. **Publish Page (`app/publish/page.tsx`)**
**Status:** ✅ Newly Connected

**Backend Endpoints:**
- `POST /api/publications/` - Create new publication

**Features:**
- 3-step publication wizard
- Form data collection (title, abstract, keywords, etc.)
- Backend submission on step 3
- Redirect to paper detail after success
- Error handling with user feedback
- Loading state during submission
- Session-based authentication

**API Functions Used:**
```typescript
import { publicationAPI } from "@/lib/api"
const result = await publicationAPI.createPublication(data, session.accessToken)
router.push(`/paper/${result.id}`)
```

**Note:** File uploads not yet implemented (requires multipart/form-data support)

---

### 5. **Paper Detail Page (`app/paper/[id]/page.tsx`)**
**Status:** ✅ Newly Connected

**Backend Endpoints:**
- `GET /api/publications/{id}/` - Get publication details
- `GET /api/comments/` - Get all comments
- `GET /api/reviews/` - Get all reviews

**Features:**
- Displays full publication details
- Shows authors with avatars and affiliations
- View count, comment count
- Abstract tab
- Discussion tab with comments
- Reviews tab with peer reviews
- Data & Code tab (if available)
- Save, share, download buttons
- Loading state
- Error handling

**API Functions Used:**
```typescript
import { publicationAPI, commentAPI, reviewAPI } from "@/lib/api"
const pubData = await publicationAPI.getPublication(pubId, token)
const commentsData = await commentAPI.getComments(token)
const reviewsData = await reviewAPI.getReviews(token)
```

---

### 6. **User Publications Page (`app/user/publications/page.tsx`)**
**Status:** ✅ Newly Connected

**Backend Endpoints:**
- `GET /api/profile/` - Get current user profile
- `GET /api/users/{id}/publications/` - Get user's publications

**Features:**
- Lists all user's publications
- Statistics dashboard (total pubs, citations, H-index, views)
- Search functionality (UI only)
- Publication cards with metadata
- Status badges
- Links to paper detail pages
- Loading state
- Empty state with "Publish Research" CTA
- Error handling

**API Functions Used:**
```typescript
import { userAPI, authAPI } from "@/lib/api"
const profile = await authAPI.getProfile(session.accessToken)
const pubs = await userAPI.getUserPublications(profile.id, token)
```

---

## 🔄 Partially Connected Pages

### 7. **Profile Page (`app/profile/[id]/page.tsx`)**
**Status:** 🔄 Not Connected Yet (Static Data)

**Needs:**
- `GET /api/users/{id}/` - Get user profile by ID
- `GET /api/users/{id}/publications/` - Get user's publications
- `POST /api/users/{id}/follow/` - Follow user
- User activity feed

---

### 8. **Group Pages (`app/group/[id]/page.tsx`, `app/user/groups/page.tsx`)**
**Status:** 🔄 Not Connected Yet (Static Data)

**Needs:**
- `GET /api/groups/` - List all groups
- `GET /api/groups/{id}/` - Get group details
- `POST /api/groups/` - Create group
- `POST /api/groups/{id}/join/` - Join group
- `POST /api/groups/{id}/leave/` - Leave group
- `GET /api/groups/{id}/members/` - Get group members

---

### 9. **Saved Publications (`app/user/saved/page.tsx`)**
**Status:** 🔄 Not Connected Yet (Static Data)

**Needs:**
- `GET /api/saved/` - Get user's saved publications
- `POST /api/saved/` - Save publication
- `DELETE /api/saved/{id}/` - Remove saved publication

---

### 10. **Admin Pages (`app/admin/*`)**
**Status:** 🔄 Not Connected Yet (Static Data)

**Needs:**
- `GET /api/users/` - List all users
- `GET /api/groups/` - List all groups
- `GET /api/reports/` - List all reports
- `GET /api/publications/` - List all publications
- Admin actions (approve, delete, ban, etc.)

---

## 🔧 API Client Structure

**Location:** `research_hub/lib/api.ts`

**Available APIs:**
```typescript
authAPI {
  login()
  register()
  refreshToken()
  getProfile()
}

userAPI {
  getUsers()
  getUser()
  updateUser()
  getUserPublications()
  getUserGroups()
  followUser()
  unfollowUser()
  getFollowers()
  getFollowing()
}

publicationAPI {
  getPublications()
  getPublication()
  createPublication()
  updatePublication()
  deletePublication()
}

groupAPI {
  getGroups()
  getGroup()
  createGroup()
  updateGroup()
  deleteGroup()
  joinGroup()
  leaveGroup()
  getMembers()
}

commentAPI {
  getComments()
  createComment()
  updateComment()
  deleteComment()
}

reviewAPI {
  getReviews()
  createReview()
  updateReview()
  deleteReview()
}

savedAPI {
  getSavedPublications()
  savePublication()
  unsavePublication()
}

notificationAPI {
  getNotifications()
  markAsRead()
}

reportAPI {
  createReport()
  getReports()
}
```

---

## 🔑 Authentication Flow

1. **Login/Register:**
   - Frontend: `app/auth/page.tsx`
   - API Route: `app/api/auth/register/route.ts`
   - Backend: `backend/api/views.py` → `register_user()`

2. **Session Management:**
   - NextAuth.js handles session
   - JWT tokens stored in session
   - Access token: 1 hour expiry
   - Refresh token: 7 days expiry

3. **API Calls:**
   - Session-aware components use `useSession()`
   - Pass `session.accessToken` to API functions
   - API client adds `Authorization: Bearer {token}` header

---

## 📋 Testing Checklist

### Before Testing:
- [ ] Django backend running on `http://localhost:8000`
- [ ] Next.js frontend running on `http://localhost:3000`
- [ ] MySQL database configured and migrated
- [ ] Superuser created for admin access
- [ ] Test data added to database

### Test Flow:
1. [ ] Register new user at `/auth`
2. [ ] Login with credentials
3. [ ] View dashboard - see backend data
4. [ ] Visit feed - see all publications
5. [ ] Create new publication at `/publish`
6. [ ] View publication detail at `/paper/{id}`
7. [ ] Check user publications at `/user/publications`
8. [ ] Test comments and reviews (if added)

---

## 🚀 Next Steps

### Priority 1: Core Features
- [ ] Connect profile pages to backend
- [ ] Connect groups pages to backend
- [ ] Connect saved publications to backend
- [ ] Implement file upload for publications

### Priority 2: Enhanced Features
- [ ] Real-time notifications
- [ ] Search functionality
- [ ] Filter and sort publications
- [ ] Pagination for large datasets

### Priority 3: Admin Features
- [ ] Connect admin dashboard
- [ ] User management
- [ ] Content moderation
- [ ] Reports handling

---

## 📝 Environment Setup

### Frontend (.env.local):
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3000
```

### Backend (.env):
```env
DB_ENGINE=django.db.backends.mysql
DB_NAME=research_hub
DB_USER=root
DB_PASSWORD=your-password
DB_HOST=localhost
DB_PORT=3306

CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

---

## 🐛 Troubleshooting

### Error: "Cannot connect to backend"
**Solution:**
1. Check if Django is running: `python manage.py runserver`
2. Verify backend URL in `.env.local`
3. Check CORS settings in Django

### Error: "Access denied for user 'root'@'localhost'"
**Solution:**
1. Update `DB_PASSWORD` in `backend/.env`
2. Create database in phpMyAdmin
3. Run migrations: `python manage.py migrate`

### Error: "Failed to fetch publications"
**Solution:**
1. Check Django logs for errors
2. Verify API endpoints exist
3. Add sample data: `python manage.py createsuperuser`
4. Create test publications in Django admin

---

## 📚 Documentation

- **Django Backend:** `backend/README.md`
- **MySQL Setup:** `backend/MYSQL_SETUP.md`
- **API Documentation:** `backend/api/urls.py`
- **Frontend Components:** `research_hub/components/`

---

**Last Updated:** November 28, 2025
**Status:** 6/10 pages connected, 4 pages partially connected
