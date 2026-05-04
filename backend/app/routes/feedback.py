from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, and_, or_
from typing import Optional, List
import time
import json

from ..database import get_db
from ..models import Feedback
from ..schemas import (
    FeedbackCreate, FeedbackUpdate, FeedbackResponse, 
    PaginationParams, PaginatedResponse, APIResponse
)
from ..services.sentiment_service import SentimentService
from ..config import config

router = APIRouter()

# Initialize sentiment service
sentiment_service = SentimentService()

@router.post("/", response_model=APIResponse, status_code=status.HTTP_201_CREATED)
async def create_feedback(
    feedback_data: FeedbackCreate,
    db: Session = Depends(get_db)
):
    """
    Submit new feedback with automatic sentiment analysis and priority classification.
    
    - **customer_name**: Optional name of customer
    - **customer_email**: Optional email of customer  
    - **feedback_text**: Main feedback content (required, min 3 chars)
    - **category**: Optional category like 'product', 'service', 'billing'
    """
    
    # Start timer for processing
    start_time = time.time()
    
    # Create new feedback object
    new_feedback = Feedback(
        customer_name=feedback_data.customer_name,
        customer_email=feedback_data.customer_email,
        feedback_text=feedback_data.feedback_text,
        category=feedback_data.category,
        is_processed=False
    )
    
    # Save to get ID first
    db.add(new_feedback)
    db.commit()
    db.refresh(new_feedback)
    
    try:
        # Perform sentiment analysis and priority classification
        analysis_result = await sentiment_service.analyze_sentiment(
            feedback_data.feedback_text
        )
        
        # Update feedback with analysis results
        new_feedback.sentiment = analysis_result["sentiment"]
        new_feedback.sentiment_score = analysis_result["sentiment_score"]
        new_feedback.confidence = analysis_result["confidence"]
        new_feedback.priority = analysis_result["priority"]
        new_feedback.priority_reason = analysis_result["priority_reason"]
        new_feedback.key_phrases = json.dumps(analysis_result["key_phrases"])
        new_feedback.actionable_insights = json.dumps(analysis_result["actionable_insights"])
        new_feedback.complaint_type = analysis_result.get("complaint_type")
        new_feedback.is_urgent = analysis_result.get("is_urgent", False)
        new_feedback.is_processed = True
        new_feedback.processing_time_ms = int((time.time() - start_time) * 1000)
        
        db.commit()
        db.refresh(new_feedback)
        
        return APIResponse(
            success=True,
            message="Feedback submitted and analyzed successfully",
            data=FeedbackResponse(**new_feedback.to_dict())
        )
        
    except Exception as e:
        # If analysis fails, mark as processed but with error
        new_feedback.is_processed = False
        new_feedback.processing_time_ms = int((time.time() - start_time) * 1000)
        db.commit()
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Sentiment analysis failed: {str(e)}"
        )

@router.get("/", response_model=PaginatedResponse)
async def get_all_feedback(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    sentiment: Optional[str] = Query(None, description="Filter by sentiment"),
    priority: Optional[str] = Query(None, description="Filter by priority"),
    category: Optional[str] = Query(None, description="Filter by category"),
    search: Optional[str] = Query(None, description="Search in feedback text"),
    db: Session = Depends(get_db)
):
    """
    Get all feedback entries with pagination and filters.
    
    - **page**: Page number (starts from 1)
    - **page_size**: Number of items per page (max 100)
    - **sentiment**: Filter by positive/negative/neutral/mixed
    - **priority**: Filter by P0/P1/P2/P3
    - **category**: Filter by category
    - **search**: Search text in feedback content
    """
    
    # Build query
    query = db.query(Feedback)
    
    # Apply filters
    if sentiment:
        query = query.filter(Feedback.sentiment == sentiment)
    
    if priority:
        query = query.filter(Feedback.priority == priority)
    
    if category:
        query = query.filter(Feedback.category == category)
    
    if search:
        query = query.filter(Feedback.feedback_text.contains(search))
    
    # Get total count
    total = query.count()
    
    # Apply pagination and ordering
    feedbacks = query.order_by(desc(Feedback.created_at))\
                     .offset((page - 1) * page_size)\
                     .limit(page_size)\
                     .all()
    
    # Convert to response format
    items = [FeedbackResponse(**f.to_dict()) for f in feedbacks]
    
    return PaginatedResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=(total + page_size - 1) // page_size
    )

@router.get("/{feedback_id}", response_model=APIResponse)
async def get_feedback_by_id(
    feedback_id: int,
    db: Session = Depends(get_db)
):
    """
    Get single feedback by ID.
    """
    
    feedback = db.query(Feedback).filter(Feedback.id == feedback_id).first()
    
    if not feedback:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Feedback with ID {feedback_id} not found"
        )
    
    return APIResponse(
        success=True,
        message="Feedback retrieved successfully",
        data=FeedbackResponse(**feedback.to_dict())
    )

@router.put("/{feedback_id}", response_model=APIResponse)
async def update_feedback(
    feedback_id: int,
    feedback_update: FeedbackUpdate,
    db: Session = Depends(get_db)
):
    """
    Update existing feedback.
    """
    
    feedback = db.query(Feedback).filter(Feedback.id == feedback_id).first()
    
    if not feedback:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Feedback with ID {feedback_id} not found"
        )
    
    # Update only provided fields
    update_data = feedback_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(feedback, field, value)
    
    db.commit()
    db.refresh(feedback)
    
    return APIResponse(
        success=True,
        message="Feedback updated successfully",
        data=FeedbackResponse(**feedback.to_dict())
    )

@router.delete("/{feedback_id}", response_model=APIResponse)
async def delete_feedback(
    feedback_id: int,
    db: Session = Depends(get_db)
):
    """
    Delete feedback by ID.
    """
    
    feedback = db.query(Feedback).filter(Feedback.id == feedback_id).first()
    
    if not feedback:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Feedback with ID {feedback_id} not found"
        )
    
    db.delete(feedback)
    db.commit()
    
    return APIResponse(
        success=True,
        message=f"Feedback with ID {feedback_id} deleted successfully",
        data=None
    )

@router.get("/urgent/all", response_model=APIResponse)
async def get_urgent_feedback(
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db)
):
    """
    Get all urgent feedback (P0 and P1 priorities).
    """
    
    urgent_feedbacks = db.query(Feedback)\
                         .filter(Feedback.priority.in_(["P0", "P1"]))\
                         .order_by(desc(Feedback.created_at))\
                         .limit(limit)\
                         .all()
    
    items = [FeedbackResponse(**f.to_dict()) for f in urgent_feedbacks]
    
    return APIResponse(
        success=True,
        message=f"Found {len(items)} urgent feedback items",
        data=items
    )

@router.post("/{feedback_id}/reprocess", response_model=APIResponse)
async def reprocess_feedback(
    feedback_id: int,
    db: Session = Depends(get_db)
):
    """
    Reprocess feedback with fresh sentiment analysis.
    Useful if analysis failed or was incomplete.
    """
    
    feedback = db.query(Feedback).filter(Feedback.id == feedback_id).first()
    
    if not feedback:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Feedback with ID {feedback_id} not found"
        )
    
    start_time = time.time()
    
    try:
        # Re-analyze sentiment
        analysis_result = await sentiment_service.analyze_sentiment(
            feedback.feedback_text
        )
        
        # Update with new analysis
        feedback.sentiment = analysis_result["sentiment"]
        feedback.sentiment_score = analysis_result["sentiment_score"]
        feedback.confidence = analysis_result["confidence"]
        feedback.priority = analysis_result["priority"]
        feedback.priority_reason = analysis_result["priority_reason"]
        feedback.key_phrases = json.dumps(analysis_result["key_phrases"])
        feedback.actionable_insights = json.dumps(analysis_result["actionable_insights"])
        feedback.complaint_type = analysis_result.get("complaint_type")
        feedback.is_urgent = analysis_result.get("is_urgent", False)
        feedback.is_processed = True
        feedback.processing_time_ms = int((time.time() - start_time) * 1000)
        
        db.commit()
        db.refresh(feedback)
        
        return APIResponse(
            success=True,
            message="Feedback reprocessed successfully",
            data=FeedbackResponse(**feedback.to_dict())
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Reprocessing failed: {str(e)}"
        )