# Research Hub - Enhanced Authentication Features

## 🚀 New Features Implemented

### 1. **Phone Number Registration with Free OTP SMS**
- Register using phone number instead of email
- Receive OTP verification code via SMS (Twilio)
- Development mode with console OTP display (no Twilio needed)
- Automatic user creation after OTP verification

### 2. **Google OAuth Login**
- Sign in with Google account (one-click)
- Automatic account creation from Google profile
- No password required

### 3. **Real-time Dynamic Updates**
- All pages fetch live data from backend APIs
- Dynamic statistics calculation (publications, citations, views)
- Collections system with real-time assignment
- Group recommendations based on user activity

---

## 📱 Phone Authentication Setup

### Backend Configuration

1. **Get Free Twilio Account** (Optional - for production SMS):
   - Visit: https://www.twilio.com/try-twilio
   - Sign up for free account
   - Get $15 free credit (enough for ~500 SMS)
   - Copy credentials:
     - Account SID
     - Auth Token
     - Phone Number

2. **Update `.env` file**:
```env
# Twilio Settings
TWILIO_ACCOUNT_SID=your_account_sid_here
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
```

3. **Development Mode** (No Twilio needed):
   - Leave Twilio credentials empty
   - OTP will print to console
   - Perfect for testing!

### API Endpoints

```python
# Send OTP to phone
POST /api/auth/phone/send-otp/
{
    "phone_number": "+1234567890"
}

# Verify OTP and login/register
POST /api/auth/phone/verify-otp/
{
    "phone_number": "+1234567890",
    "otp": "123456",
    "username": "optional_username"  # Auto-generated if not provided
}

# Response includes JWT tokens
{
    "message": "Phone verified successfully",
    "user": { ... },
    "access": "eyJ...",
    "refresh": "eyJ..."
}
```

---

## 🔐 Google OAuth Setup

### Backend Configuration

1. **Create Google OAuth App**:
   - Visit: https://console.cloud.google.com/
   - Create new project or select existing
   - Enable "Google+ API"
   - Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
   - Application type: "Web application"
   - Authorized redirect URIs:
     - `http://localhost:3000`
     - `http://localhost:3000/auth/callback`
   - Copy:
     - Client ID
     - Client Secret

2. **Update `.env` file**:
```env
# Google OAuth Settings
GOOGLE_CLIENT_ID=your_client_id_here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret_here
```

### API Endpoint

```python
# Authenticate with Google
POST /api/auth/google/
{
    "token": "google_id_token_from_frontend"
}

# Response includes JWT tokens
{
    "message": "Google authentication successful",
    "user": { ... },
    "access": "eyJ...",
    "refresh": "eyJ..."
}
```

---

## 🎨 Frontend Integration (Next.js)

### Install Required Packages

```bash
cd research_hub
npm install @react-oauth/google react-phone-number-input libphonenumber-js
```

### Phone Authentication Component

```typescript
'use client';

import { useState } from 'react';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';

export default function PhoneAuth() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');

  const sendOTP = async () => {
    const res = await fetch('http://localhost:8000/api/auth/phone/send-otp/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone_number: phone }),
    });
    
    if (res.ok) {
      setStep('otp');
    }
  };

  const verifyOTP = async () => {
    const res = await fetch('http://localhost:8000/api/auth/phone/verify-otp/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone_number: phone, otp }),
    });
    
    const data = await res.json();
    // Store tokens and redirect
    localStorage.setItem('accessToken', data.access);
  };

  return (
    <div>
      {step === 'phone' ? (
        <div>
          <PhoneInput
            placeholder="Enter phone number"
            value={phone}
            onChange={setPhone}
            defaultCountry="US"
          />
          <button onClick={sendOTP}>Send OTP</button>
        </div>
      ) : (
        <div>
          <input
            type="text"
            placeholder="Enter 6-digit OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            maxLength={6}
          />
          <button onClick={verifyOTP}>Verify</button>
        </div>
      )}
    </div>
  );
}
```

### Google OAuth Component

```typescript
'use client';

import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';

export default function GoogleAuth() {
  const handleGoogleSuccess = async (credentialResponse) => {
    const res = await fetch('http://localhost:8000/api/auth/google/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: credentialResponse.credential }),
    });
    
    const data = await res.json();
    // Store tokens and redirect
    localStorage.setItem('accessToken', data.access);
  };

  return (
    <GoogleOAuthProvider clientId="YOUR_GOOGLE_CLIENT_ID">
      <GoogleLogin
        onSuccess={handleGoogleSuccess}
        onError={() => console.log('Login Failed')}
        useOneTap
      />
    </GoogleOAuthProvider>
  );
}
```

---

## 📊 Updated Database Schema

### New Fields in User Model
```python
class User(AbstractUser):
    email = models.EmailField(unique=True, blank=True, null=True)  # Now optional
    phone_number = PhoneNumberField(unique=True, blank=True, null=True)  # NEW
    phone_verified = models.BooleanField(default=False)  # NEW
    # ... other fields
```

### New PhoneOTP Model
```python
class PhoneOTP(models.Model):
    phone_number = PhoneNumberField()
    otp = models.CharField(max_length=6)
    created_at = models.DateTimeField(default=timezone.now)
    is_verified = models.BooleanField(default=False)
    
    # OTP expires after 5 minutes
```

---

## 🧪 Testing Guide

### Test Phone Authentication (Development Mode)

1. **Start backend**: `python manage.py runserver`
2. **Send OTP request**:
```bash
curl -X POST http://localhost:8000/api/auth/phone/send-otp/ \
  -H "Content-Type: application/json" \
  -d '{"phone_number": "+1234567890"}'
```
3. **Check console** for OTP (e.g., "123456")
4. **Verify OTP**:
```bash
curl -X POST http://localhost:8000/api/auth/phone/verify-otp/ \
  -H "Content-Type: application/json" \
  -d '{"phone_number": "+1234567890", "otp": "123456"}'
```

### Test Google OAuth

1. Get Google token from frontend
2. Test endpoint:
```bash
curl -X POST http://localhost:8000/api/auth/google/ \
  -H "Content-Type: application/json" \
  -d '{"token": "eyJhbGc..."}'
```

---

## 🔧 Configuration Files

### Backend Packages Installed
```
twilio==9.8.7                    # SMS sending
django-phonenumber-field==8.4.0  # Phone number validation
phonenumbers==9.0.19             # Phone number parsing
social-auth-app-django==5.6.0    # Social authentication
google-auth==2.41.1              # Google authentication
google-auth-oauthlib==1.2.3      # Google OAuth flow
google-auth-httplib2==0.2.1      # Google auth transport
```

### Settings Updates
```python
INSTALLED_APPS = [
    # ...
    'phonenumber_field',  # NEW
    'social_django',      # NEW
]

AUTHENTICATION_BACKENDS = (
    'social_core.backends.google.GoogleOAuth2',  # NEW
    'django.contrib.auth.backends.ModelBackend',
)
```

---

## 🚦 API Endpoints Summary

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register/` | Email registration |
| POST | `/api/auth/login/` | Email login |
| POST | `/api/auth/phone/send-otp/` | Send OTP to phone |
| POST | `/api/auth/phone/verify-otp/` | Verify OTP & login |
| POST | `/api/auth/google/` | Google OAuth login |
| POST | `/api/auth/token/refresh/` | Refresh JWT token |
| GET | `/api/profile/` | Get user profile |

### All Other Endpoints
- Publications, Groups, Collections (fully dynamic)
- Comments, Reviews, Saved items
- Admin panel operations
- All return real-time data from MySQL database

---

## 📝 Environment Variables Template

```env
# Django
SECRET_KEY=your_secret_key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database
DB_ENGINE=django.db.backends.mysql
DB_NAME=research_hub
DB_USER=root
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=3306

# Twilio (Optional - for SMS)
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=+1...

# Google OAuth (Required for Google login)
GOOGLE_CLIENT_ID=....apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=...

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:3000
```

---

## ✅ Features Checklist

- [x] Phone number registration with OTP
- [x] SMS sending via Twilio (with dev mode)
- [x] OTP expiration (5 minutes)
- [x] Google OAuth integration
- [x] Automatic user creation from Google
- [x] JWT token generation for all auth methods
- [x] Phone number validation
- [x] Development mode (console OTP)
- [x] All pages dynamic with real-time data
- [x] Collections system with assignment
- [x] Dynamic statistics calculation
- [x] Admin panel for OTP management

---

## 🎯 Next Steps

1. **Add Frontend Components**:
   - Phone auth UI with OTP input
   - Google OAuth button
   - Phone number input with country code selector

2. **Production Deployment**:
   - Set up Twilio production account
   - Configure Google OAuth production credentials
   - Update CORS settings
   - Use environment variables

3. **Enhanced Features** (Optional):
   - Rate limiting for OTP requests
   - Resend OTP functionality
   - Multiple auth method linking (phone + email + Google)
   - Two-factor authentication

---

## 🐛 Troubleshooting

### OTP Not Received
- **Development**: Check Django console output
- **Production**: Verify Twilio credentials and phone number format

### Google Auth Failed
- Verify Client ID is correct
- Check redirect URIs in Google Console
- Ensure token is not expired

### Phone Number Invalid
- Use E.164 format: `+1234567890`
- Include country code
- Use PhoneNumberField for validation

---

## 📚 Documentation Links

- [Twilio Free Trial](https://www.twilio.com/try-twilio)
- [Google OAuth Setup](https://developers.google.com/identity/protocols/oauth2)
- [django-phonenumber-field](https://github.com/stefanfoulis/django-phonenumber-field)
- [social-auth-app-django](https://python-social-auth.readthedocs.io/)

---

**Your Research Hub is now a real-world application with modern authentication!** 🚀
