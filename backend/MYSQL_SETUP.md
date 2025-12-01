# 🔧 MySQL/phpMyAdmin Setup Guide

## Step-by-Step Instructions

### Step 1: Create Database in phpMyAdmin

1. Open your browser and go to: **http://localhost/phpmyadmin/**

2. Click on **"New"** in the left sidebar (or go to the "Databases" tab)

3. Create a new database:
   - **Database name:** `research_hub`
   - **Collation:** Select `utf8mb4_unicode_ci`
   - Click **"Create"**

### Step 2: Find Your MySQL Root Password

Your MySQL root password depends on which package you installed:

**XAMPP Users:**
- Default password is usually **empty** (blank)
- Username: `root`
- Password: ` ` (leave blank)

**WAMP Users:**
- Default password is usually **empty** (blank)
- Username: `root`
- Password: ` ` (leave blank)

**MAMP Users:**
- Username: `root`
- Password: `root`

**Laragon Users:**
- Username: `root`
- Password: ` ` (leave blank)

### Step 3: Update the .env File

Open the file: `backend\.env`

Update these lines with your MySQL credentials:

```env
DB_ENGINE=django.db.backends.mysql
DB_NAME=research_hub
DB_USER=root
DB_PASSWORD=YOUR_PASSWORD_HERE
DB_HOST=localhost
DB_PORT=3306
```

**Examples:**

**If using XAMPP/WAMP (no password):**
```env
DB_ENGINE=django.db.backends.mysql
DB_NAME=research_hub
DB_USER=root
DB_PASSWORD=
DB_HOST=localhost
DB_PORT=3306
```

**If using MAMP (password is 'root'):**
```env
DB_ENGINE=django.db.backends.mysql
DB_NAME=research_hub
DB_USER=root
DB_PASSWORD=root
DB_HOST=localhost
DB_PORT=3306
```

### Step 4: Verify MySQL is Running

Make sure your MySQL server is running:

**XAMPP:**
- Open XAMPP Control Panel
- Make sure **MySQL** has a green "Running" status
- If not, click "Start" next to MySQL

**WAMP:**
- Make sure WAMP icon is green
- Both Apache and MySQL should be running

**Other Tools:**
- Check if MySQL service is running in your control panel

### Step 5: Test the Connection

Run this command to test if Django can connect to MySQL:

```powershell
cd "d:\Year3_semester1\WCT II\Mid-term_backend\backend"
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py check --database default
```

**Expected output:**
```
System check identified no issues (0 silenced).
```

### Step 6: Run Migrations

Once the connection works, create all the database tables:

```powershell
cd "d:\Year3_semester1\WCT II\Mid-term_backend\backend"
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py migrate
```

This will create all 20 tables in your MySQL database.

### Step 7: Create Admin User

```powershell
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py createsuperuser
```

### Step 8: Verify in phpMyAdmin

1. Go back to http://localhost/phpmyadmin/
2. Click on your `research_hub` database in the left sidebar
3. You should see all the tables created:
   - users
   - publications
   - groups
   - comments
   - reviews
   - etc.

---

## 🔍 Troubleshooting

### Error: "Access denied for user 'root'@'localhost'"

**Solution:** Your MySQL root user has a password. Find it and update `.env` file.

**How to find/reset MySQL password:**

1. Open phpMyAdmin
2. If you can access it, your password works
3. Go to: User accounts tab
4. Look for `root@localhost`
5. Click "Edit privileges"
6. Click "Change password"
7. Set a new password or leave blank
8. Update your `.env` file accordingly

### Error: "Unknown database 'research_hub'"

**Solution:** Create the database first in phpMyAdmin (Step 1)

### Error: "Can't connect to MySQL server"

**Solution:** 
- Make sure MySQL is running in XAMPP/WAMP control panel
- Check if port 3306 is being used
- Try restarting MySQL service

### MySQL Server Not Starting

1. Check if port 3306 is already in use
2. Open Command Prompt as Administrator:
   ```cmd
   netstat -ano | findstr :3306
   ```
3. If another program is using it, either stop that program or change MySQL port

---

## 📝 Quick Command Reference

```powershell
# Navigate to backend
cd "d:\Year3_semester1\WCT II\Mid-term_backend\backend"

# Test database connection
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py check --database default

# Create database tables
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py migrate

# Create superuser
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py createsuperuser

# Start Django server
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py runserver
```

---

## ✅ Current Configuration

**File:** `backend\.env`

```env
DB_ENGINE=django.db.backends.mysql
DB_NAME=research_hub
DB_USER=root
DB_PASSWORD=          # ← UPDATE THIS WITH YOUR PASSWORD
DB_HOST=localhost
DB_PORT=3306
```

---

## 🎯 After Setup Complete

Once everything is working:

1. ✅ Database created in phpMyAdmin
2. ✅ All tables migrated
3. ✅ Admin user created
4. ✅ Django server running

You can:
- Access Django admin: http://localhost:8000/admin/
- View database in phpMyAdmin: http://localhost/phpmyadmin/
- Use the API: http://localhost:8000/api/
- Test connection: http://localhost:3000/test-connection

---

## 🔄 Switch Back to SQLite (If Needed)

If you want to go back to SQLite, just edit `.env`:

```env
DB_ENGINE=django.db.backends.sqlite3
# DB_NAME=research_hub
# DB_USER=root
# DB_PASSWORD=
# DB_HOST=localhost
# DB_PORT=3306
```

Then run migrations again:
```powershell
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py migrate
```

---

Need help? Check your:
1. ✅ MySQL is running (XAMPP/WAMP control panel)
2. ✅ Database `research_hub` exists in phpMyAdmin
3. ✅ Correct password in `.env` file
4. ✅ Port 3306 is not blocked
