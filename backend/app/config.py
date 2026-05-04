import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

class Config:
    """Central configuration class for the entire application"""
    
    # API Keys
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
    
    # Database
    DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./data/feedback.db")
    
    # Application Settings
    APP_NAME = "Sentiment Feedback Classifier"
    APP_VERSION = "1.0.0"
    DEBUG = os.getenv("DEBUG", "False").lower() == "true"
    
    # Gemini Model Configuration
    GEMINI_MODEL = "gemini-1.5-flash"  # Fast, free, works on CPU
    MAX_RETRIES = 3
    TIMEOUT = 30  # seconds
    
    # Sentiment Categories
    SENTIMENT_CATEGORIES = ["positive", "negative", "neutral", "mixed"]
    
    # Priority Levels
    PRIORITY_LEVELS = {
        "P0": "Critical - Immediate action required",
        "P1": "High - Address within 24 hours", 
        "P2": "Medium - Address within 1 week",
        "P3": "Low - Address in next sprint"
    }
    
    # Feedback Validation
    MAX_FEEDBACK_LENGTH = 5000
    MIN_FEEDBACK_LENGTH = 3
    
    # Pagination
    DEFAULT_PAGE_SIZE = 20
    MAX_PAGE_SIZE = 100

class TestConfig(Config):
    """Configuration for testing"""
    DATABASE_URL = "sqlite:///./data/test.db"
    DEBUG = True

# Create config instance
config = Config()