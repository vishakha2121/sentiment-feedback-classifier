from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum

# Enums for validation
class SentimentEnum(str, Enum):
    POSITIVE = "positive"
    NEGATIVE = "negative"
    NEUTRAL = "neutral"
    MIXED = "mixed"

class PriorityEnum(str, Enum):
    P0 = "P0"  # Critical
    P1 = "P1"  # High
    P2 = "P2"  # Medium
    P3 = "P3"  # Low

# Request Schemas
class FeedbackCreate(BaseModel):
    """Schema for creating new feedback"""
    customer_name: Optional[str] = Field(None, max_length=100)
    customer_email: Optional[str] = Field(None, max_length=200)
    feedback_text: str = Field(..., min_length=3, max_length=5000)
    category: Optional[str] = Field(None, max_length=50)
    
    @validator('feedback_text')
    def validate_feedback(cls, v):
        if not v or not v.strip():
            raise ValueError('Feedback text cannot be empty')
        return v.strip()
    
    @validator('customer_email')
    def validate_email(cls, v):
        if v and '@' not in v:
            raise ValueError('Invalid email format')
        return v

class FeedbackUpdate(BaseModel):
    """Schema for updating existing feedback"""
    customer_name: Optional[str] = None
    customer_email: Optional[str] = None
    category: Optional[str] = None
    sentiment: Optional[SentimentEnum] = None
    priority: Optional[PriorityEnum] = None
    is_processed: Optional[bool] = None

# Response Schemas
class SentimentAnalysisResponse(BaseModel):
    """Schema for sentiment analysis response"""
    sentiment: SentimentEnum
    sentiment_score: float = Field(..., ge=0, le=1)
    confidence: float = Field(..., ge=0, le=1)
    priority: PriorityEnum
    priority_reason: str
    key_phrases: List[str]
    actionable_insights: List[str]
    complaint_type: Optional[str]
    is_urgent: bool

class FeedbackResponse(BaseModel):
    """Schema for feedback response"""
    id: int
    customer_name: Optional[str]
    customer_email: Optional[str]
    feedback_text: str
    category: Optional[str]
    sentiment: str
    sentiment_score: Optional[float]
    confidence: Optional[float]
    priority: str
    priority_reason: Optional[str]
    key_phrases: List[str] = []
    actionable_insights: List[str] = []
    complaint_type: Optional[str]
    is_urgent: bool
    is_processed: bool
    processing_time_ms: Optional[int]
    created_at: Optional[str]
    updated_at: Optional[str]
    
    class Config:
        from_attributes = True

# Analytics Schemas
class SentimentStats(BaseModel):
    """Schema for sentiment statistics"""
    total: int
    positive: int
    negative: int
    neutral: int
    mixed: int
    positive_percentage: float
    negative_percentage: float
    neutral_percentage: float
    mixed_percentage: float

class PriorityStats(BaseModel):
    """Schema for priority statistics"""
    P0: int  # Critical
    P1: int  # High
    P2: int  # Medium
    P3: int  # Low
    
class DashboardStats(BaseModel):
    """Complete dashboard statistics"""
    total_feedbacks: int
    sentiment_stats: SentimentStats
    priority_stats: PriorityStats
    urgent_count: int
    unprocessed_count: int
    average_sentiment_score: float
    top_categories: List[Dict[str, Any]]
    
# Report Schemas
class ReportRequest(BaseModel):
    """Schema for generating report"""
    report_type: str = Field(..., pattern="^(sentiment_summary|priority_report|detailed_analysis)$")
    date_range_start: Optional[datetime] = None
    date_range_end: Optional[datetime] = None
    include_actionable_insights: bool = True

class ReportResponse(BaseModel):
    """Schema for report response"""
    id: int
    title: str
    description: Optional[str]
    report_data: Dict[str, Any]
    report_type: str
    total_feedbacks: int
    positive_count: int
    negative_count: int
    neutral_count: int
    mixed_count: int
    created_at: str
    
# Pagination Schema
class PaginationParams(BaseModel):
    """Schema for pagination parameters"""
    page: int = Field(1, ge=1)
    page_size: int = Field(20, ge=1, le=100)
    sentiment: Optional[SentimentEnum] = None
    priority: Optional[PriorityEnum] = None
    search: Optional[str] = None

class PaginatedResponse(BaseModel):
    """Paginated feedback response"""
    items: List[FeedbackResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
    
# API Response Wrapper
class APIResponse(BaseModel):
    """Standard API response wrapper"""
    success: bool
    message: str
    data: Optional[Any] = None
    error: Optional[str] = None
    
    class Config:
        from_attributes = True