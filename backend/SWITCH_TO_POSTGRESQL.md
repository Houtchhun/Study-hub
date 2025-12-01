# 🔄 Switch from SQLite to PostgreSQL

## ✅ Preparation Complete!

Your Django backend is now configured to support both SQLite and PostgreSQL. You can easily switch between them using the `.env` file.

---

## 📋 Quick Switch Instructions

### Current Setup:
- ✅ psycopg2-binary installed
- ✅ Settings updated to read from .env
- ✅ Currently using SQLite
- ✅ Ready to switch to PostgreSQL

---

## 🚀 Steps to Switch to PostgreSQL

### Step 1: Install PostgreSQL (If Not Already Installed)

**Download:** https://www.postgresql.org/download/windows/

During installation:
- Set a password for the `postgres` user (remember this!)
- Default port: 5432
- Install pgAdmin (optional but recommended)

### Step 2: Create Database and User

**Option A: Using pgAdmin (GUI)**
1. Open pgAdmin
2. Connect to PostgreSQL (use postgres password)
3. Right-click "Databases" → Create → Database
   - Name: `research_hub`
4. Open Query Tool and run:
```sql
CREATE USER research_hub_user WITH PASSWORD 'research_hub_2025';
ALTER ROLE research_hub_user SET client_encoding TO 'utf8';
ALTER ROLE research_hub_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE research_hub_user SET timezone TO 'UTC';
GRANT ALL PRIVILEGES ON DATABASE research_hub TO research_hub_user;
ALTER USER research_hub_user CREATEDB;
```

**Option B: Using Command Line**
```powershell
# Find psql.exe (usually in C:\Program Files\PostgreSQL\16\bin\)
# Run:
psql -U postgres

# In psql prompt:
CREATE DATABASE research_hub;
CREATE USER research_hub_user WITH PASSWORD 'research_hub_2025';
ALTER ROLE research_hub_user SET client_encoding TO 'utf8';
ALTER ROLE research_hub_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE research_hub_user SET timezone TO 'UTC';
GRANT ALL PRIVILEGES ON DATABASE research_hub TO research_hub_user;
ALTER USER research_hub_user CREATEDB;
\q
```

### Step 3: Update .env File

Edit `backend/.env` and change these lines:

**From (SQLite):**
```env
DB_ENGINE=django.db.backends.sqlite3
```

**To (PostgreSQL):**
```env
DB_ENGINE=django.db.backends.postgresql
DB_NAME=research_hub
DB_USER=research_hub_user
DB_PASSWORD=research_hub_2025
DB_HOST=localhost
DB_PORT=5432
```

### Step 4: Run Migrations

```powershell
cd "d:\Year3_semester1\WCT II\Mid-term_backend\backend"

# Apply all migrations to PostgreSQL
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py migrate
```

### Step 5: Create Superuser

```powershell
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py createsuperuser
```

### Step 6: Test the Connection

```powershell
# Check database connection
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py check --database default

# View current database
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py shell -c "from django.db import connection; print(f'Database: {connection.settings_dict[\"NAME\"]}'); print(f'Engine: {connection.settings_dict[\"ENGINE\"]}')"
```

### Step 7: Start Server

```powershell
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py runserver
```

---

## 🔄 Migrating Data from SQLite to PostgreSQL

If you have existing data in SQLite that you want to move to PostgreSQL:

### Method 1: Using Django's dumpdata/loaddata

```powershell
cd "d:\Year3_semester1\WCT II\Mid-term_backend\backend"

# 1. Export data from SQLite (while still using SQLite)
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py dumpdata > data_backup.json

# 2. Switch to PostgreSQL in .env file

# 3. Run migrations on PostgreSQL
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py migrate

# 4. Load data into PostgreSQL
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py loaddata data_backup.json
```

### Method 2: Using Django Admin

1. Keep SQLite, export data via admin
2. Switch to PostgreSQL
3. Import data via admin

---

## ⚡ Quick Commands Reference

### Check Current Database
```powershell
cd "d:\Year3_semester1\WCT II\Mid-term_backend\backend"
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py shell -c "from django.db import connection; print(connection.settings_dict['ENGINE'])"
```

### Test PostgreSQL Connection
```powershell
# This will fail if PostgreSQL is not set up correctly
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py check --database default
```

### View Database Tables
```powershell
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py shell -c "from django.db import connection; print('\n'.join(connection.introspection.table_names()))"
```

### Count Records
```powershell
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py shell -c "from api.models import User, Publication, Group; print(f'Users: {User.objects.count()}'); print(f'Publications: {Publication.objects.count()}'); print(f'Groups: {Group.objects.count()}')"
```

---

## 🔧 Troubleshooting

### Error: "psycopg2" not found
Already installed! But if needed:
```powershell
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/pip.exe" install psycopg2-binary
```

### Error: Connection refused
1. Check if PostgreSQL service is running:
   - Open Services (Win + R → services.msc)
   - Find "postgresql" service
   - Ensure it's running
2. Check the port (default: 5432)
3. Verify HOST in .env is "localhost"

### Error: Authentication failed
1. Check username and password in .env
2. Verify user exists in PostgreSQL:
```sql
\du  -- in psql to list users
```
3. Reset password if needed:
```sql
ALTER USER research_hub_user WITH PASSWORD 'new_password';
```

### Error: Permission denied
```sql
-- In psql:
GRANT ALL PRIVILEGES ON DATABASE research_hub TO research_hub_user;
ALTER USER research_hub_user CREATEDB;
```

### Error: Database does not exist
```sql
-- In psql:
CREATE DATABASE research_hub;
```

---

## 🔄 Switching Back to SQLite

Simply edit `.env` and change:

```env
# Comment out PostgreSQL
# DB_ENGINE=django.db.backends.postgresql

# Uncomment SQLite
DB_ENGINE=django.db.backends.sqlite3
```

Then restart the server.

---

## 📊 PostgreSQL vs SQLite Comparison

### SQLite (Current):
✅ No installation required
✅ File-based, easy backup
✅ Perfect for development
✅ Simple setup
❌ Not good for production
❌ Limited concurrent access

### PostgreSQL:
✅ Production-ready
✅ Better performance
✅ Concurrent connections
✅ Advanced features
✅ Industry standard
❌ Requires installation
❌ More complex setup

---

## 🎯 Recommended Workflow

1. **Development**: Use SQLite (current setup)
2. **Testing**: Switch to PostgreSQL to test production environment
3. **Production**: Deploy with PostgreSQL

---

## 📝 Complete Setup Checklist

- [ ] PostgreSQL installed on Windows
- [ ] Database `research_hub` created
- [ ] User `research_hub_user` created with password
- [ ] Privileges granted to user
- [ ] `.env` file updated with PostgreSQL credentials
- [ ] Migrations applied: `python manage.py migrate`
- [ ] Superuser created: `python manage.py createsuperuser`
- [ ] Server tested: `python manage.py runserver`
- [ ] Admin panel accessible: http://localhost:8000/admin/
- [ ] API working: http://localhost:8000/api/

---

## 🚀 Next Steps After PostgreSQL Setup

1. Create superuser
2. Add sample data via admin panel
3. Test all API endpoints
4. Test frontend connection
5. Backup your database regularly

---

## 💡 Pro Tips

- Use pgAdmin to manage your PostgreSQL database visually
- Backup PostgreSQL: `pg_dump -U research_hub_user research_hub > backup.sql`
- Restore PostgreSQL: `psql -U research_hub_user research_hub < backup.sql`
- Monitor database size and performance in pgAdmin
- Use PostgreSQL for staging/production environments

---

**Ready to switch! Just follow the steps above.** 🎉

Current status: ✅ Configured for both SQLite and PostgreSQL
Currently using: SQLite (default)
To switch: Update `.env` file and run migrations
