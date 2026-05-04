#!/usr/bin/env python3
"""
Run script for Sentiment Feedback Classifier Backend
Usage: python run.py
"""

import os
import sys
import uvicorn
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def check_environment():
    """Check if all required environment variables are set"""
    print("\n🔍 Checking environment configuration...")
    
    # Check Gemini API Key
    gemini_key = os.getenv("GEMINI_API_KEY")
    if not gemini_key or gemini_key == "your_gemini_api_key_here":
        print("⚠️  WARNING: GEMINI_API_KEY not set in .env file")
        print("   Get your free API key from: https://makersuite.google.com/app/apikey")
        print("   The app will use fallback mode (rule-based analysis)\n")
    else:
        print("✅ Gemini API Key found")
    
    # Check database directory
    db_url = os.getenv("DATABASE_URL", "sqlite:///./data/feedback.db")
    if db_url.startswith("sqlite:///"):
        db_path = db_url.replace("sqlite:///", "")
        db_dir = os.path.dirname(db_path)
        if db_dir and not os.path.exists(db_dir):
            os.makedirs(db_dir, exist_ok=True)
            print(f"✅ Created database directory: {db_dir}")
    
    # Check debug mode
    debug = os.getenv("DEBUG", "False").lower() == "true"
    print(f"🔧 Debug mode: {'ON' if debug else 'OFF'}")
    
    print("✅ Environment check complete\n")

def initialize_database():
    """Initialize database tables"""
    print("📦 Initializing database...")
    try:
        # Import here to avoid circular imports
        from app.database import init_db
        init_db()
        print("✅ Database initialized successfully\n")
    except Exception as e:
        print(f"❌ Database initialization failed: {e}")
        print("   Make sure you have installed all requirements: pip install -r requirements.txt\n")
        sys.exit(1)

def load_sample_data():
    """Load sample data if database is empty"""
    print("📊 Checking for sample data...")
    try:
        from sqlalchemy import create_engine
        from sqlalchemy.orm import sessionmaker
        from app.config import config
        from app.models import Feedback
        import pandas as pd
        import os
        
        engine = create_engine(config.DATABASE_URL, connect_args={"check_same_thread": False})
        Session = sessionmaker(bind=engine)
        db = Session()
        
        # Check if feedback table is empty
        count = db.query(Feedback).count()
        
        if count == 0:
            print("   No data found. Loading sample feedback data...")
            csv_path = os.path.join(os.path.dirname(__file__), "data", "sample_feedback.csv")
            
            if os.path.exists(csv_path):
                df = pd.read_csv(csv_path)
                
                for _, row in df.iterrows():
                    feedback = Feedback(
                        customer_name=row.get('customer_name'),
                        customer_email=row.get('customer_email'),
                        feedback_text=row['feedback_text'],
                        category=row.get('category'),
                        sentiment="pending",  # Will be analyzed when processed
                        is_processed=False
                    )
                    db.add(feedback)
                
                db.commit()
                print(f"✅ Loaded {len(df)} sample feedback entries")
            else:
                print("⚠️  sample_feedback.csv not found")
        else:
            print(f"   Database already has {count} feedback entries")
        
        db.close()
        
    except Exception as e:
        print(f"⚠️  Could not load sample data: {e}")
    
    print()

def main():
    """Main function to run the application"""
    print("=" * 60)
    print("🚀 Sentiment Feedback Classifier - Backend Server")
    print("=" * 60)
    
    # Check environment
    check_environment()
    
    # Initialize database
    initialize_database()
    
    # Load sample data
    load_sample_data()
    
    # Get configuration from environment
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 8000))
    reload = os.getenv("RELOAD", "True").lower() == "true"
    debug = os.getenv("DEBUG", "False").lower() == "true"
    
    print("=" * 60)
    print("🎯 Starting Server...")
    print(f"📍 Host: {host}")
    print(f"🔌 Port: {port}")
    print(f"🔄 Auto-reload: {reload}")
    print(f"🐛 Debug: {debug}")
    print("=" * 60)
    print("\n📚 API Documentation:")
    print(f"   Swagger UI: http://localhost:{port}/docs")
    print(f"   ReDoc: http://localhost:{port}/redoc")
    print("\n💡 Health Check:")
    print(f"   http://localhost:{port}/health")
    print("\n⚠️  Press Ctrl+C to stop the server\n")
    
    try:
        # Run the FastAPI application
        uvicorn.run(
            "app.main:app",
            host=host,
            port=port,
            reload=reload,
            log_level="info" if not debug else "debug"
        )
    except KeyboardInterrupt:
        print("\n\n👋 Shutting down gracefully...")
        print("✅ Server stopped")
    except Exception as e:
        print(f"\n❌ Failed to start server: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()