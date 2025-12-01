# PostgreSQL Setup for Research Hub

## Step-by-Step PostgreSQL Configuration

### Step 1: Install PostgreSQL

**Download PostgreSQL for Windows:**
- Visit: https://www.postgresql.org/download/windows/
- Download the installer (latest version recommended)
- Run the installer
- Remember the password you set for the postgres user during installation
- Default port: 5432

### Step 2: Install Python PostgreSQL Driver

```powershell
cd "d:\Year3_semester1\WCT II\Mid-term_backend\backend"
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/pip.exe" install psycopg2-binary
```

### Step 3: Create Database and User

**Option A: Using pgAdmin (GUI)**
1. Open pgAdmin (installed with PostgreSQL)
2. Connect to PostgreSQL server (use postgres password)
3. Right-click "Databases" → Create → Database
   - Database name: `research_hub`
   - Owner: postgres
4. Click "Query Tool" and run:
```sql
CREATE USER research_hub_user WITH PASSWORD 'research_hub_2025';
GRANT ALL PRIVILEGES ON DATABASE research_hub TO research_hub_user;
```

**Option B: Using Command Line (psql)**
```powershell
# Open PowerShell and run:
psql -U postgres

# Then in psql prompt, run:
CREATE DATABASE research_hub;
CREATE USER research_hub_user WITH PASSWORD 'research_hub_2025';
GRANT ALL PRIVILEGES ON DATABASE research_hub TO research_hub_user;
\q
```

### Step 4: Update Django Settings

The settings will be updated to use environment variables.

### Step 5: Create .env File

Create a file `backend/.env` with your database credentials:
```env
# Database Configuration
DB_ENGINE=django.db.backends.postgresql
DB_NAME=research_hub
DB_USER=research_hub_user
DB_PASSWORD=research_hub_2025
DB_HOST=localhost
DB_PORT=5432

# Keep other settings
SECRET_KEY=django-insecure-9^r$innj7p#=7cz8yw$l*n476p5c1s7(1#jle4^ozkoszm2j@2
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
```

### Step 6: Run Migrations

```powershell
cd "d:\Year3_semester1\WCT II\Mid-term_backend\backend"
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py migrate
```

### Step 7: Create Superuser

```powershell
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py createsuperuser
```

### Step 8: Start Server

```powershell
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py runserver
```

## Testing PostgreSQL Connection

```powershell
# Test database connection
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py check --database default

# View database info
& "D:/Year3_semester1/WCT II/Mid-term_backend/.venv/Scripts/python.exe" manage.py shell -c "from django.db import connection; print(f'Database: {connection.settings_dict[\"NAME\"]}'); print(f'Engine: {connection.settings_dict[\"ENGINE\"]}')"
```

## Troubleshooting

### "psycopg2" not found
```powershell
pip install psycopg2-binary
```

### Connection refused
- Check if PostgreSQL service is running
- Windows Services → PostgreSQL → Start

### Authentication failed
- Verify username and password in .env file
- Check PostgreSQL pg_hba.conf file

### Permission denied
In PostgreSQL, run:
```sql
ALTER USER research_hub_user CREATEDB;
GRANT ALL PRIVILEGES ON DATABASE research_hub TO research_hub_user;
```

## Advantages of PostgreSQL

✅ Production-ready database
✅ Better performance with multiple users
✅ Advanced features (full-text search, JSON support)
✅ Concurrent connections
✅ Robust and reliable
✅ Industry standard for Django applications

## Managing PostgreSQL

### Using pgAdmin
- View all databases and tables
- Run SQL queries
- Monitor performance
- Backup and restore

### Using Command Line (psql)
```powershell
# Connect to database
psql -U research_hub_user -d research_hub

# List all tables
\dt

# Query data
SELECT * FROM users;

# Exit
\q
```

### Backup Database
```powershell
pg_dump -U research_hub_user research_hub > backup.sql
```

### Restore Database
```powershell
psql -U research_hub_user research_hub < backup.sql
```

## Next Steps After Setup

1. Verify connection is working
2. Run migrations
3. Create superuser
4. Access admin panel: http://localhost:8000/admin/
5. Test API endpoints
6. Add sample data

Your database will be more robust and production-ready! 🚀
