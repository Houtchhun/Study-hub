# Research Hub - Quick Start Guide

## 🎉 Project Structure

```
Mid-term_backend/
├── backend/                    # Django REST API Backend
│   ├── api/                   # Main API app
│   ├── research_hub_backend/  # Django project settings
│   ├── manage.py
│   ├── requirements.txt
│   └── README.md
│
└── research_hub/              # Next.js Frontend
    ├── app/                   # Next.js app directory
    ├── components/            # React components
    ├── lib/                   # Utilities
    ├── package.json
    └── .env.local
```

## ✅ Current Status

Both servers are running:
- **Backend (Django)**: http://localhost:8000
- **Frontend (Next.js)**: http://localhost:3000

## 🚀 Backend Features

### Authentication
- JWT-based authentication
- User registration and login
- Token refresh mechanism

### API Endpoints
- `/api/auth/register/` - Register new user
- `/api/auth/login/` - Login user
- `/api/profile/` - Get user profile
- `/api/users/` - User management
- `/api/publications/` - Publications CRUD
- `/api/groups/` - Research groups
- `/api/comments/` - Comments system
- `/api/reviews/` - Reviews and ratings
- `/api/saved/` - Saved publications
- `/api/notifications/` - Notifications
- `/api/reports/` - Content moderation

### Database Models Implemented
✅ User (custom user with research profile)
✅ Publication (papers with files and metadata)
✅ Group (research communities)
✅ GroupMembership (roles: admin, moderator, member)
✅ Comment (threaded comments)
✅ Review (5-star ratings)
✅ CoAuthor (publication co-authors)
✅ SavedPublication (bookmarks)
✅ Follow (user relationships)
✅ Notification (system alerts)
✅ Report (moderation system)

## 🔧 Backend Commands

### Start Backend Server
```bash
cd "d:\Year3_semester1\WCT II\Mid-term_backend\backend"
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py runserver
```

### Create Admin User
```bash
cd "d:\Year3_semester1\WCT II\Mid-term_backend\backend"
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py createsuperuser
```

### Access Admin Panel
http://localhost:8000/admin/

## 🎨 Frontend Commands

### Start Frontend Server
```bash
cd "d:\Year3_semester1\WCT II\Mid-term_backend\research_hub"
npm run dev
```

## 📝 Testing the Backend

### Test Registration (PowerShell)
```powershell
$body = @{
    username = "testuser"
    email = "test@example.com"
    password = "testpass123"
    first_name = "Test"
    last_name = "User"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8000/api/auth/register/" -Method POST -Body $body -ContentType "application/json"
```

### Test Login
```powershell
$body = @{
    email = "test@example.com"
    password = "testpass123"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8000/api/auth/login/" -Method POST -Body $body -ContentType "application/json"
```

### Test Get Publications
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/api/publications/" -Method GET
```

## 🔐 Authentication Flow

1. **Register**: POST `/api/auth/register/` with user data
2. **Login**: POST `/api/auth/login/` with email and password
3. **Receive**: Get `access` and `refresh` tokens
4. **Use**: Include `Authorization: Bearer <access_token>` in headers
5. **Refresh**: POST `/api/auth/token/refresh/` with refresh token

## 📊 Database

Currently using SQLite for development (`db.sqlite3`).
For production, switch to PostgreSQL by updating `DATABASES` in `settings.py`.

## 🌐 CORS Configuration

Backend is configured to accept requests from:
- http://localhost:3000
- http://localhost:3001

## 📁 File Uploads

Media files (profile pictures, publications) are stored in:
- `backend/media/profile_pictures/`
- `backend/media/publications/`
- `backend/media/group_covers/`

## 🛠️ Next Steps

1. **Create Admin User**: Run `createsuperuser` to access admin panel
2. **Test API**: Use Postman, curl, or PowerShell to test endpoints
3. **Frontend Integration**: Update frontend to use backend API
4. **Add Sample Data**: Create test users, groups, and publications

## 📚 Documentation

- Backend README: `backend/README.md`
- API Documentation: Access Django REST Framework browsable API at http://localhost:8000/api/
- Frontend README: `research_hub/README.md`

## 🐛 Troubleshooting

### Backend won't start
- Check if Python virtual environment is activated
- Verify all dependencies are installed: `pip install -r requirements.txt`

### Frontend connection errors
- Ensure backend is running on port 8000
- Check CORS settings in `backend/research_hub_backend/settings.py`

### Database errors
- Run migrations: `python manage.py migrate`
- Check if `db.sqlite3` exists

## 🎓 Built With

**Backend:**
- Django 5.1
- Django REST Framework 3.15
- Simple JWT for authentication
- django-cors-headers

**Frontend:**
- Next.js 16.0
- React
- TypeScript
- Tailwind CSS
- NextAuth.js

---

**Ready to start developing!** 🚀
