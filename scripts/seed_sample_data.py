#!/usr/bin/env python3
"""
Seed Sample Data Script
Loads sample feedback data from CSV into database
Usage: python scripts/seed_sample_data.py
"""

import os
import sys
import csv
import json
import sqlite3
from pathlib import Path
from datetime import datetime, timedelta
import random

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def load_csv_data():
    """Load sample data from CSV file"""
    root_dir = Path(__file__).parent.parent
    csv_path = root_dir / "backend" / "data" / "sample_feedback.csv"
    
    if not csv_path.exists():
        print(f"❌ CSV file not found: {csv_path}")
        return []
    
    sample_data = []
    with open(csv_path, 'r') as f:
        reader = csv.DictReader(f)
        for row in reader:
            sample_data.append(row)
    
    return sample_data

def generate_additional_sample_data(count=20):
    """Generate additional sample data programmatically"""
    customers = [
        ("John Smith", "john.smith@example.com"),
        ("Emma Johnson", "emma.j@example.com"),
        ("Michael Brown", "michael.b@example.com"),
        ("Sarah Wilson", "sarah.w@example.com"),
        ("David Lee", "david.lee@example.com"),
        ("Lisa Chen", "lisa.chen@example.com"),
        ("James Taylor", "james.t@example.com"),
        ("Maria Garcia", "maria.g@example.com"),
    ]
    
    feedback_templates = {
        'positive': [
            "Absolutely love this product! It has exceeded all my expectations.",
            "Great customer service, very responsive and helpful.",
            "The new update is fantastic! So many useful features.",
            "Best purchase I've made this year. Highly recommend!",
            "Works perfectly and the interface is very intuitive.",
        ],
        'negative': [
            "Having constant issues with the app crashing. Please fix!",
            "Customer support took 3 days to respond. Very disappointed.",
            "The billing system is confusing and overcharged me twice.",
            "Feature X is broken and no one seems to care about fixing it.",
            "The mobile app is very slow and often freezes.",
        ],
        'neutral': [
            "Product works as expected. Nothing special but gets the job done.",
            "Fair price for what you get. average experience overall.",
            "Some features are good, others need improvement.",
            "Decent product but could use some enhancements.",
        ],
        'mixed': [
            "Good product but terrible support experience.",
            "Love the features but the pricing is too high.",
            "Great when it works, but too many bugs lately.",
            "Nice interface but missing key functionality.",
        ]
    }
    
    categories = ['product', 'service', 'billing', 'support', 'bug', 'feature_request']
    complaint_types = ['bug', 'feature_request', 'support', 'billing', 'other']
    
    sample_data = []
    
    for i in range(count):
        # Randomly select sentiment distribution
        rand = random.random()
        if rand < 0.4:  # 40% positive
            sentiment = 'positive'
            sentiment_score = random.uniform(0.7, 0.98)
            priority = 'P3'
            is_urgent = False
        elif rand < 0.65:  # 25% negative
            sentiment = 'negative'
            sentiment_score = random.uniform(0.05, 0.35)
            priority = random.choice(['P0', 'P1', 'P2'])
            is_urgent = priority in ['P0', 'P1']
        elif rand < 0.85:  # 20% neutral
            sentiment = 'neutral'
            sentiment_score = random.uniform(0.4, 0.6)
            priority = 'P3'
            is_urgent = False
        else:  # 15% mixed
            sentiment = 'mixed'
            sentiment_score = random.uniform(0.4, 0.7)
            priority = random.choice(['P2', 'P3'])
            is_urgent = False
        
        # Select feedback text
        feedback_text = random.choice(feedback_templates[sentiment])
        
        # Select random customer
        customer = random.choice(customers)
        
        # Create date within last 90 days
        days_ago = random.randint(0, 90)
        created_at = datetime.now() - timedelta(days=days_ago)
        
        sample_data.append({
            'customer_name': customer[0],
            'customer_email': customer[1],
            'feedback_text': feedback_text,
            'category': random.choice(categories),
            'sentiment': sentiment,
            'sentiment_score': round(sentiment_score, 2),
            'confidence': round(random.uniform(0.75, 0.98), 2),
            'priority': priority,
            'priority_reason': f"{sentiment.upper()} feedback - {'urgent' if is_urgent else 'standard'} priority",
            'complaint_type': random.choice(complaint_types),
            'is_urgent': 1 if is_urgent else 0,
            'is_processed': 1,
            'key_phrases': json.dumps([f"phrase_{i+1}", f"keyword_{i+1}"]),
            'actionable_insights': json.dumps([f"Action item {i+1}", f"Follow up on {sentiment} feedback"]),
            'created_at': created_at.strftime('%Y-%m-%d %H:%M:%S')
        })
    
    return sample_data

def seed_database():
    """Seed database with sample data"""
    print("=" * 60)
    print("🌱 Seeding Database with Sample Data")
    print("=" * 60)
    
    root_dir = Path(__file__).parent.parent
    db_path = root_dir / "backend" / "data" / "feedback.db"
    
    if not db_path.exists():
        print(f"❌ Database not found at {db_path}")
        print("   Please run 'python scripts/setup_db.py' first")
        return False
    
    # Check if data already exists
    with sqlite3.connect(db_path) as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) FROM feedbacks")
        existing_count = cursor.fetchone()[0]
        
        if existing_count > 0:
            print(f"\n⚠️ Database already has {existing_count} feedback records")
            response = input("Do you want to add more sample data? (y/N): ")
            if response.lower() != 'y':
                print("❌ Seeding cancelled")
                return False
    
    # Load sample data
    print("\n📖 Loading sample data...")
    csv_data = load_csv_data()
    generated_data = generate_additional_sample_data(20)
    
    all_data = csv_data + generated_data
    
    if not all_data:
        print("❌ No data to seed")
        return False
    
    print(f"   Found {len(csv_data)} records from CSV")
    print(f"   Generated {len(generated_data)} additional records")
    print(f"   Total: {len(all_data)} records")
    
    # Insert data
    print("\n💾 Inserting data into database...")
    
    insert_sql = """
    INSERT OR IGNORE INTO feedbacks (
        customer_name, customer_email, feedback_text, category,
        sentiment, sentiment_score, confidence, priority,
        priority_reason, complaint_type, is_urgent, is_processed,
        key_phrases, actionable_insights, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """
    
    inserted_count = 0
    with sqlite3.connect(db_path) as conn:
        cursor = conn.cursor()
        
        for record in all_data:
            try:
                # Prepare values
                values = (
                    record.get('customer_name'),
                    record.get('customer_email', ''),
                    record.get('feedback_text'),
                    record.get('category'),
                    record.get('sentiment', 'pending'),
                    record.get('sentiment_score'),
                    record.get('confidence'),
                    record.get('priority', 'P3'),
                    record.get('priority_reason', ''),
                    record.get('complaint_type', 'other'),
                    record.get('is_urgent', 0),
                    record.get('is_processed', 0),
                    record.get('key_phrases'),
                    record.get('actionable_insights'),
                    record.get('created_at', datetime.now().strftime('%Y-%m-%d %H:%M:%S'))
                )
                
                cursor.execute(insert_sql, values)
                inserted_count += 1
                
                if inserted_count % 10 == 0:
                    print(f"   Inserted {inserted_count} records...")
                    
            except Exception as e:
                print(f"   ⚠️ Error inserting record: {e}")
        
        conn.commit()
    
    print(f"\n✅ Successfully inserted {inserted_count} feedback records!")
    
    # Show summary
    print("\n📊 Database Summary:")
    with sqlite3.connect(db_path) as conn:
        cursor = conn.cursor()
        
        cursor.execute("SELECT COUNT(*) FROM feedbacks")
        total = cursor.fetchone()[0]
        print(f"  Total feedbacks: {total}")
        
        cursor.execute("""
            SELECT sentiment, COUNT(*) 
            FROM feedbacks 
            GROUP BY sentiment
        """)
        for row in cursor.fetchall():
            print(f"    - {row[0]}: {row[1]}")
        
        cursor.execute("""
            SELECT priority, COUNT(*) 
            FROM feedbacks 
            GROUP BY priority
        """)
        print("  Priority distribution:")
        for row in cursor.fetchall():
            print(f"    - {row[0]}: {row[1]}")
    
    return True

def main():
    """Main function"""
    print("\n" + "=" * 60)
    print("🌱 Sentiment Feedback Classifier - Sample Data Seeder")
    print("=" * 60)
    
    if seed_database():
        print("\n" + "=" * 60)
        print("🎉 Sample data seeded successfully!")
        print("=" * 60)
        print("\n💡 You can now:")
        print("  1. Run: python run.py (to start the server)")
        print("  2. Visit: http://localhost:8000/feedback (to view data)")
    else:
        print("\n❌ Seeding failed!")
        sys.exit(1)

if __name__ == "__main__":
    main()