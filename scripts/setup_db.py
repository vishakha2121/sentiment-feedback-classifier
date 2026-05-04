#!/usr/bin/env python3
"""
Database Setup Script
Creates all necessary tables and initializes the database
Usage: python scripts/setup_db.py
"""

import os
import sys
import sqlite3
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.config import config
from app.database import init_db, engine

def run_migrations():
    """Run all SQL migration files"""
    print("=" * 60)
    print("📦 Database Setup Script")
    print("=" * 60)
    
    # Get the project root directory
    root_dir = Path(__file__).parent.parent
    migrations_dir = root_dir / "database" / "migrations"
    
    # Check if migrations directory exists
    if not migrations_dir.exists():
        print(f"❌ Migrations directory not found: {migrations_dir}")
        return False
    
    # Get all SQL files in order
    migration_files = sorted([f for f in migrations_dir.glob("*.sql") if f.name != "init_db.sql"])
    
    if not migration_files:
        print("⚠️ No migration files found")
        return False
    
    # Create database directory if not exists
    db_path = root_dir / "backend" / "data" / "feedback.db"
    db_path.parent.mkdir(parents=True, exist_ok=True)
    
    print(f"\n📁 Database path: {db_path}")
    print(f"📁 Migrations directory: {migrations_dir}")
    print(f"\n🚀 Running {len(migration_files)} migrations...\n")
    
    # Run each migration
    for migration in migration_files:
        print(f"  → Running: {migration.name}")
        try:
            with sqlite3.connect(db_path) as conn:
                with open(migration, 'r') as f:
                    sql_script = f.read()
                    conn.executescript(sql_script)
            print(f"    ✅ {migration.name} completed")
        except Exception as e:
            print(f"    ❌ Error in {migration.name}: {e}")
            return False
    
    print("\n✅ All migrations completed successfully!")
    return True

def verify_tables():
    """Verify that all tables were created"""
    print("\n📊 Verifying database tables...")
    
    root_dir = Path(__file__).parent.parent
    db_path = root_dir / "backend" / "data" / "feedback.db"
    
    expected_tables = ['feedbacks', 'reports', 'sqlite_sequence']
    
    try:
        with sqlite3.connect(db_path) as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
            tables = [row[0] for row in cursor.fetchall()]
            
            print(f"\n  Found tables: {', '.join(tables)}")
            
            for table in expected_tables:
                if table in tables:
                    print(f"    ✅ {table} exists")
                else:
                    print(f"    ⚠️ {table} not found (may be optional)")
        
        return True
    except Exception as e:
        print(f"❌ Error verifying tables: {e}")
        return False

def show_table_stats():
    """Show statistics for each table"""
    print("\n📈 Table Statistics:")
    print("-" * 40)
    
    root_dir = Path(__file__).parent.parent
    db_path = root_dir / "backend" / "data" / "feedback.db"
    
    try:
        with sqlite3.connect(db_path) as conn:
            cursor = conn.cursor()
            
            # Feedbacks table stats
            cursor.execute("SELECT COUNT(*) FROM feedbacks")
            feedback_count = cursor.fetchone()[0]
            print(f"  📝 Feedbacks: {feedback_count} records")
            
            if feedback_count > 0:
                cursor.execute("SELECT COUNT(*) FROM feedbacks WHERE is_processed = 1")
                processed = cursor.fetchone()[0]
                cursor.execute("SELECT COUNT(*) FROM feedbacks WHERE is_processed = 0")
                unprocessed = cursor.fetchone()[0]
                print(f"     - Processed: {processed}")
                print(f"     - Pending: {unprocessed}")
            
            # Reports table stats
            cursor.execute("SELECT COUNT(*) FROM reports")
            report_count = cursor.fetchone()[0]
            print(f"  📊 Reports: {report_count} records")
            
    except Exception as e:
        print(f"  ⚠️ Could not get stats: {e}")

def main():
    """Main function"""
    print("\n" + "=" * 60)
    print("🚀 Sentiment Feedback Classifier - Database Setup")
    print("=" * 60)
    
    # Run migrations
    if run_migrations():
        print("\n" + "=" * 60)
        print("🎉 Database setup completed successfully!")
        print("=" * 60)
        
        # Verify tables
        verify_tables()
        
        # Show stats
        show_table_stats()
        
        print("\n💡 Next steps:")
        print("  1. Run: python scripts/seed_sample_data.py (to add sample data)")
        print("  2. Run: python run.py (to start the server)")
        print("  3. Visit: http://localhost:8000/docs (to see API docs)")
    else:
        print("\n❌ Database setup failed!")
        sys.exit(1)

if __name__ == "__main__":
    main()