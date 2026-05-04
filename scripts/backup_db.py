#!/usr/bin/env python3
"""
Database Backup Script
Creates backups of the database with timestamps
Usage: python scripts/backup_db.py
       python scripts/backup_db.py --restore backup_file.db
"""

import os
import sys
import shutil
import argparse
import sqlite3
from pathlib import Path
from datetime import datetime
import glob

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.config import config

def get_db_path():
    """Get the database path from config"""
    root_dir = Path(__file__).parent.parent
    db_path = root_dir / "backend" / "data" / "feedback.db"
    return db_path

def get_backup_dir():
    """Get the backup directory path"""
    root_dir = Path(__file__).parent.parent
    backup_dir = root_dir / "database" / "backup"
    backup_dir.mkdir(parents=True, exist_ok=True)
    return backup_dir

def create_backup():
    """Create a backup of the database"""
    print("=" * 60)
    print("💾 Database Backup")
    print("=" * 60)
    
    db_path = get_db_path()
    backup_dir = get_backup_dir()
    
    if not db_path.exists():
        print(f"❌ Database not found at {db_path}")
        return False
    
    # Create backup filename with timestamp
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_name = f"feedback_backup_{timestamp}.db"
    backup_path = backup_dir / backup_name
    
    print(f"\n📁 Source: {db_path}")
    print(f"📁 Destination: {backup_path}")
    
    # Get database size before backup
    db_size = db_path.stat().st_size / (1024 * 1024)  # Size in MB
    
    try:
        # Create backup using SQLite backup API
        source_conn = sqlite3.connect(db_path)
        dest_conn = sqlite3.connect(backup_path)
        
        source_conn.backup(dest_conn)
        
        source_conn.close()
        dest_conn.close()
        
        print(f"\n✅ Backup created successfully!")
        print(f"   Size: {db_size:.2f} MB")
        print(f"   Location: {backup_path}")
        
        # Also create a compressed version
        import gzip
        compressed_path = backup_path.with_suffix('.db.gz')
        with open(backup_path, 'rb') as f_in:
            with gzip.open(compressed_path, 'wb') as f_out:
                shutil.copyfileobj(f_in, f_out)
        
        compressed_size = compressed_path.stat().st_size / (1024 * 1024)
        print(f"   Compressed: {compressed_size:.2f} MB")
        
        return True
        
    except Exception as e:
        print(f"❌ Backup failed: {e}")
        return False

def restore_backup(backup_file):
    """Restore database from a backup file"""
    print("=" * 60)
    print("🔄 Database Restore")
    print("=" * 60)
    
    db_path = get_db_path()
    backup_path = Path(backup_file)
    
    if not backup_path.exists():
        print(f"❌ Backup file not found: {backup_path}")
        return False
    
    # Check if backup is compressed
    if backup_path.suffix == '.gz':
        import gzip
        temp_path = backup_path.with_suffix('')
        with gzip.open(backup_path, 'rb') as f_in:
            with open(temp_path, 'wb') as f_out:
                shutil.copyfileobj(f_in, f_out)
        backup_path = temp_path
    
    print(f"\n📁 Backup: {backup_path}")
    print(f"📁 Target: {db_path}")
    
    # Confirm restore
    print("\n⚠️ WARNING: This will overwrite your current database!")
    response = input("Are you sure you want to continue? (yes/no): ")
    
    if response.lower() != 'yes':
        print("❌ Restore cancelled")
        return False
    
    # Create backup of current database before restore
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    pre_restore_backup = get_backup_dir() / f"pre_restore_backup_{timestamp}.db"
    shutil.copy2(db_path, pre_restore_backup)
    print(f"   Created pre-restore backup: {pre_restore_backup}")
    
    try:
        # Restore the backup
        shutil.copy2(backup_path, db_path)
        print(f"\n✅ Database restored successfully from {backup_path}")
        return True
        
    except Exception as e:
        print(f"❌ Restore failed: {e}")
        return False

def list_backups():
    """List all available backups"""
    print("=" * 60)
    print("📋 Available Backups")
    print("=" * 60)
    
    backup_dir = get_backup_dir()
    
    # Find all backup files
    backup_files = list(backup_dir.glob("feedback_backup_*.db"))
    backup_files.extend(backup_dir.glob("feedback_backup_*.db.gz"))
    
    if not backup_files:
        print("\n📭 No backups found")
        return
    
    # Sort by modification time (newest first)
    backup_files.sort(key=lambda x: x.stat().st_mtime, reverse=True)
    
    print("\n  Date & Time              Size      File")
    print("  " + "-" * 60)
    
    for backup in backup_files:
        stat = backup.stat()
        mtime = datetime.fromtimestamp(stat.st_mtime).strftime("%Y-%m-%d %H:%M:%S")
        size = stat.st_size / (1024 * 1024)
        name = backup.name
        
        print(f"  {mtime}  {size:>6.2f} MB  {name}")
    
    print(f"\n  Total backups: {len(backup_files)}")
    print(f"  Backup directory: {backup_dir}")

def cleanup_old_backups(keep_count=30):
    """Delete old backups keeping only the most recent N"""
    print("=" * 60)
    print("🧹 Cleaning Old Backups")
    print("=" * 60)
    
    backup_dir = get_backup_dir()
    
    # Find all backup files
    backup_files = list(backup_dir.glob("feedback_backup_*.db"))
    backup_files.extend(backup_dir.glob("feedback_backup_*.db.gz"))
    
    # Sort by modification time (oldest first)
    backup_files.sort(key=lambda x: x.stat().st_mtime)
    
    if len(backup_files) <= keep_count:
        print(f"\n📭 No old backups to clean (keeping {len(backup_files)} of {keep_count} max)")
        return
    
    to_delete = backup_files[:-keep_count]
    
    print(f"\n  Keeping: {keep_count} most recent backups")
    print(f"  Deleting: {len(to_delete)} old backups\n")
    
    for backup in to_delete:
        backup.unlink()
        print(f"    ✅ Deleted: {backup.name}")
    
    print(f"\n✅ Cleanup completed! Remaining backups: {keep_count}")

def main():
    """Main function"""
    parser = argparse.ArgumentParser(description='Database backup and restore utility')
    parser.add_argument('--restore', type=str, help='Restore database from backup file')
    parser.add_argument('--list', action='store_true', help='List all available backups')
    parser.add_argument('--cleanup', type=int, nargs='?', const=30, help='Cleanup old backups (keep N, default 30)')
    parser.add_argument('--backup', action='store_true', help='Create a new backup')
    
    args = parser.parse_args()
    
    if args.restore:
        restore_backup(args.restore)
    elif args.list:
        list_backups()
    elif args.cleanup:
        cleanup_old_backups(args.cleanup)
    elif args.backup:
        create_backup()
    else:
        # Default action: create backup
        create_backup()

if __name__ == "__main__":
    main()