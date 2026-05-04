from sqlalchemy import Column, Integer, String, Float, DateTime, Text, Boolean, Index
from sqlalchemy.sql import func
from .database import Base
import json

class Feedback(Base):
    """Feedback model - stores customer feedback with sentiment analysis"""
    
    __tablename__ = "feedbacks"
    
    # Primary Key
    id = Column(Integer, primary_key=True, index=True)
    
    # Customer Information
    customer_name = Column(String(100), nullable=True)
    customer_email = Column(String(200), nullable=True)
    
    # Feedback Content
    feedback_text = Column(Text, nullable=False)
    category = Column(String(50), nullable=True)  # e.g., "product", "service", "billing"
    
    # Sentiment Analysis Results
    sentiment = Column(String(20), nullable=False, default="pending")  # positive, negative, neutral, mixed
    sentiment_score = Column(Float, nullable=True)  # Score from 0 to 1
    confidence = Column(Float, nullable=True)  # Confidence in sentiment prediction
    
    # Priority Classification
    priority = Column(String(5), nullable=True, default="P3")  # P0, P1, P2, P3
    priority_reason = Column(String(500), nullable=True)  # Why this priority
    
    # Key Insights
    key_phrases = Column(Text, nullable=True)  # Store as JSON string
    actionable_insights = Column(Text, nullable=True)  # Action items from feedback
    
    # Metadata
    complaint_type = Column(String(100), nullable=True)  # e.g., "bug", "feature_request", "support"
    is_urgent = Column(Boolean, default=False)
    
    # Processing Status
    is_processed = Column(Boolean, default=False)
    processing_time_ms = Column(Integer, nullable=True)  # Time taken for analysis
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Indexes for faster queries
    __table_args__ = (
        Index('idx_sentiment', 'sentiment'),
        Index('idx_priority', 'priority'),
        Index('idx_created', 'created_at'),
        Index('idx_urgent', 'is_urgent'),
    )
    
    def to_dict(self):
        """Convert model to dictionary"""
        return {
            "id": self.id,
            "customer_name": self.customer_name,
            "customer_email": self.customer_email,
            "feedback_text": self.feedback_text,
            "category": self.category,
            "sentiment": self.sentiment,
            "sentiment_score": self.sentiment_score,
            "confidence": self.confidence,
            "priority": self.priority,
            "priority_reason": self.priority_reason,
            "key_phrases": json.loads(self.key_phrases) if self.key_phrases else [],
            "actionable_insights": json.loads(self.actionable_insights) if self.actionable_insights else [],
            "complaint_type": self.complaint_type,
            "is_urgent": self.is_urgent,
            "is_processed": self.is_processed,
            "processing_time_ms": self.processing_time_ms,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None
        }
    
    def __repr__(self):
        return f"<Feedback(id={self.id}, sentiment='{self.sentiment}', priority='{self.priority}'>"

class Report(Base):
    """Report model - stores generated actionable reports"""
    
    __tablename__ = "reports"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    report_data = Column(Text, nullable=False)  # JSON string of report data
    report_type = Column(String(50), default="sentiment_summary")
    date_range_start = Column(DateTime, nullable=True)
    date_range_end = Column(DateTime, nullable=True)
    
    # Metrics snapshot
    total_feedbacks = Column(Integer, default=0)
    positive_count = Column(Integer, default=0)
    negative_count = Column(Integer, default=0)
    neutral_count = Column(Integer, default=0)
    mixed_count = Column(Integer, default=0)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    def to_dict(self):
        import json
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "report_data": json.loads(self.report_data) if self.report_data else {},
            "report_type": self.report_type,
            "date_range_start": self.date_range_start.isoformat() if self.date_range_start else None,
            "date_range_end": self.date_range_end.isoformat() if self.date_range_end else None,
            "total_feedbacks": self.total_feedbacks,
            "positive_count": self.positive_count,
            "negative_count": self.negative_count,
            "neutral_count": self.neutral_count,
            "mixed_count": self.mixed_count,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }