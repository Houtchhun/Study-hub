# Study Hub - Research Collaboration Platform

A modern full-stack research collaboration platform built with Next.js and Django.

## Features

- 🔐 **Multiple Authentication Methods**
  - Email/Password registration and login
  - Phone number authentication with SMS OTP
  - Google OAuth integration
  - JWT token-based authentication

- 📚 **Publication Management**
  - Create, edit, and publish research papers
  - Save publications to custom collections
  - View statistics (citations, views, downloads)
  - Search and filter publications

- 👥 **Group Collaboration**
  - Create and manage research groups
  - Join public/private groups
  - Group discussions and content sharing
  - Member management and roles

- 💬 **Social Features**
  - Comment on publications
  - Review and rate papers
  - Follow researchers
  - Real-time notifications

- 🎯 **User Profiles**
  - Customizable researcher profiles
  - Publication history
  - Research interests
  - Academic affiliations

- 🛡️ **Admin Panel**
  - User management
  - Content moderation
  - Group oversight
  - Report handling

## Tech Stack

### Frontend
- **Framework:** Next.js 16.0.0 (with Turbopack)
- **Language:** TypeScript
- **Authentication:** NextAuth.js
- **Styling:** Tailwind CSS
- **UI Components:** shadcn/ui
- **HTTP Client:** Fetch API

### Backend
- **Framework:** Django 5.2.3
- **API:** Django REST Framework 3.16.1
- **Authentication:** JWT (djangorestframework-simplejwt)
- **Database:** MySQL
- **SMS Service:** Twilio
- **Social Auth:** django-social-auth

## Prerequisites

- Python 3.12+
- Node.js 18+
- MySQL 8.0+
- npm or yarn

## Installation

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your database credentials
```

5. Run migrations:
```bash
python manage.py migrate
```

6. Create superuser:
```bash
python manage.py createsuperuser
```

7. Start development server:
```bash
python manage.py runserver
```

Backend will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd research_hub
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env.local
# Edit .env.local with your API URL and OAuth credentials
```

4. Start development server:
```bash
npm run dev
```

Frontend will be available at `http://localhost:3000`

## Environment Variables

### Backend (.env)

```env
# Database
DB_ENGINE=django.db.backends.mysql
DB_NAME=research_hub
DB_USER=root
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=3306

# Twilio (Optional - for SMS OTP)
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_twilio_number

# Google OAuth (Optional)
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
```

### Frontend (.env.local)

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_secret_key
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## API Documentation

### Authentication Endpoints

- `POST /api/auth/register/` - Register with email
- `POST /api/auth/login/` - Login with email
- `POST /api/auth/phone/send-otp/` - Send OTP to phone
- `POST /api/auth/phone/verify-otp/` - Verify phone OTP
- `POST /api/auth/google/` - Google OAuth login
- `POST /api/auth/token/refresh/` - Refresh JWT token

### Main Endpoints

- `/api/publications/` - Publications CRUD
- `/api/groups/` - Groups CRUD
- `/api/users/` - User management
- `/api/saved/` - Saved publications
- `/api/collections/` - Collections CRUD
- `/api/comments/` - Comments
- `/api/reviews/` - Reviews
- `/api/notifications/` - Notifications

Full API documentation available at `http://localhost:8000/api/docs/` (when running)

## Development

### Running Tests

Backend:
```bash
cd backend
python manage.py test
```

Frontend:
```bash
cd research_hub
npm test
```

### Code Style

Backend follows PEP 8 style guide.
Frontend uses ESLint and Prettier.

## Deployment

### Backend Deployment

1. Set `DEBUG=False` in production
2. Configure allowed hosts
3. Set up proper database (PostgreSQL recommended)
4. Collect static files: `python manage.py collectstatic`
5. Use production server (Gunicorn, uWSGI)

### Frontend Deployment

1. Build production bundle: `npm run build`
2. Deploy to Vercel, Netlify, or custom server
3. Configure environment variables on hosting platform

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, email support@studyhub.com or create an issue in the repository.

## Acknowledgments

- Next.js team for the amazing framework
- Django community for excellent documentation
- shadcn for beautiful UI components
- All contributors and supporters
