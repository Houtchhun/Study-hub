import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'research_hub_backend.settings')
django.setup()

from django.db import connection

print("=" * 50)
print("DATABASE CONFIGURATION")
print("=" * 50)
print(f"Engine: {connection.settings_dict['ENGINE']}")
print(f"Database: {connection.settings_dict['NAME']}")
print(f"User: {connection.settings_dict.get('USER', 'N/A')}")
print(f"Host: {connection.settings_dict.get('HOST', 'N/A')}")
print(f"Port: {connection.settings_dict.get('PORT', 'N/A')}")
print("=" * 50)

# Test connection
try:
    connection.ensure_connection()
    print("✅ Database connection successful!")
except Exception as e:
    print(f"❌ Database connection failed: {e}")
