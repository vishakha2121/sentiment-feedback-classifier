from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, desc
from typing import List, Dict, Any
from datetime import datetime, timedelta

from ..database import get_db
from ..models import Feedback
from ..schemas import (
    DashboardStats, SentimentStats, PriorityStats, APIResponse
)

router = APIRouter()

@router.get("/dashboard", response_model=APIResponse)
async def get_dashboard_stats(
    days: int = Query(30, ge=1, le=365, description="Number of days to analyze"),
    db: Session = Depends(get_db)
):
    """
    Get complete dashboard statistics for the last N days.
    
    - **days**: Number of days to include in analysis (default 30)
    """
    
    # Calculate date range
    cutoff_date = datetime.now() - timedelta(days=days)
    
    # Get all feedback in date range
    query = db.query(Feedback).filter(Feedback.created_at >= cutoff_date)
    total_feedbacks = query.count()
    
    # Sentiment counts
    sentiment_counts = {
        "positive": query.filter(Feedback.sentiment == "positive").count(),
        "negative": query.filter(Feedback.sentiment == "negative").count(),
        "neutral": query.filter(Feedback.sentiment == "neutral").count(),
        "mixed": query.filter(Feedback.sentiment == "mixed").count()
    }
    
    # Priority counts
    priority_counts = {
        "P0": query.filter(Feedback.priority == "P0").count(),
        "P1": query.filter(Feedback.priority == "P1").count(),
        "P2": query.filter(Feedback.priority == "P2").count(),
        "P3": query.filter(Feedback.priority == "P3").count()
    }
    
    # Calculate percentages
    sentiment_stats = SentimentStats(
        total=total_feedbacks,
        positive=sentiment_counts["positive"],
        negative=sentiment_counts["negative"],
        neutral=sentiment_counts["neutral"],
        mixed=sentiment_counts["mixed"],
        positive_percentage=round((sentiment_counts["positive"]/total_feedbacks*100), 2) if total_feedbacks > 0 else 0,
        negative_percentage=round((sentiment_counts["negative"]/total_feedbacks*100), 2) if total_feedbacks > 0 else 0,
        neutral_percentage=round((sentiment_counts["neutral"]/total_feedbacks*100), 2) if total_feedbacks > 0 else 0,
        mixed_percentage=round((sentiment_counts["mixed"]/total_feedbacks*100), 2) if total_feedbacks > 0 else 0
    )
    
    priority_stats = PriorityStats(
        P0=priority_counts["P0"],
        P1=priority_counts["P1"],
        P2=priority_counts["P2"],
        P3=priority_counts["P3"]
    )
    
    # Get top categories
    top_categories = db.query(
        Feedback.category, 
        func.count(Feedback.id).label('count')
    ).filter(Feedback.created_at >= cutoff_date)\
     .filter(Feedback.category.isnot(None))\
     .group_by(Feedback.category)\
     .order_by(desc('count'))\
     .limit(5)\
     .all()
    
    top_categories_list = [
        {"category": cat, "count": count} 
        for cat, count in top_categories
    ]
    
    # Calculate average sentiment score
    avg_sentiment = db.query(func.avg(Feedback.sentiment_score))\
                      .filter(Feedback.created_at >= cutoff_date)\
                      .filter(Feedback.sentiment_score.isnot(None))\
                      .scalar() or 0
    
    dashboard_data = DashboardStats(
        total_feedbacks=total_feedbacks,
        sentiment_stats=sentiment_stats,
        priority_stats=priority_stats,
        urgent_count=priority_counts["P0"] + priority_counts["P1"],
        unprocessed_count=query.filter(Feedback.is_processed == False).count(),
        average_sentiment_score=round(avg_sentiment, 3),
        top_categories=top_categories_list
    )
    
    return APIResponse(
        success=True,
        message=f"Dashboard stats for last {days} days",
        data=dashboard_data.dict()
    )

@router.get("/sentiment/trend", response_model=APIResponse)
async def get_sentiment_trend(
    days: int = Query(30, ge=1, le=365),
    interval: str = Query("day", regex="^(day|week|month)$"),
    db: Session = Depends(get_db)
):
    """
    Get sentiment trend over time.
    
    - **days**: Number of days to analyze
    - **interval**: Group by 'day', 'week', or 'month'
    """
    
    cutoff_date = datetime.now() - timedelta(days=days)
    
    # Different grouping strategies
    if interval == "day":
        date_trunc = func.date(Feedback.created_at)
    elif interval == "week":
        date_trunc = func.strftime('%Y-%W', Feedback.created_at)
    else:  # month
        date_trunc = func.strftime('%Y-%m', Feedback.created_at)
    
    # Get trend data
    trend_data = db.query(
        date_trunc.label('period'),
        Feedback.sentiment,
        func.count(Feedback.id).label('count')
    ).filter(Feedback.created_at >= cutoff_date)\
     .group_by('period', Feedback.sentiment)\
     .order_by('period')\
     .all()
    
    # Format response
    result = {}
    for period, sentiment, count in trend_data:
        if period not in result:
            result[period] = {
                "positive": 0,
                "negative": 0,
                "neutral": 0,
                "mixed": 0,
                "total": 0
            }
        result[period][sentiment] = count
        result[period]["total"] += count
    
    # Convert to list format for chart
    trend_list = [
        {
            "period": period,
            **stats
        }
        for period, stats in result.items()
    ]
    
    return APIResponse(
        success=True,
        message=f"Sentiment trend for last {days} days",
        data={
            "interval": interval,
            "data": trend_list
        }
    )

@router.get("/priority/distribution", response_model=APIResponse)
async def get_priority_distribution(
    db: Session = Depends(get_db)
):
    """
    Get distribution of feedback by priority.
    """
    
    priority_data = db.query(
        Feedback.priority,
        func.count(Feedback.id).label('count')
    ).filter(Feedback.priority.isnot(None))\
     .group_by(Feedback.priority)\
     .all()
    
    distribution = [
        {
            "priority": priority,
            "count": count,
            "label": get_priority_label(priority)
        }
        for priority, count in priority_data
    ]
    
    return APIResponse(
        success=True,
        message="Priority distribution",
        data=distribution
    )

def get_priority_label(priority: str) -> str:
    """Get human-readable priority label"""
    labels = {
        "P0": "Critical - Immediate",
        "P1": "High - 24 hours",
        "P2": "Medium - 1 week",
        "P3": "Low - Next sprint"
    }
    return labels.get(priority, priority)

@router.get("/insights/top-issues", response_model=APIResponse)
async def get_top_issues(
    limit: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db)
):
    """
    Get most common complaint types and issues.
    """
    
    # Group by complaint type
    issue_data = db.query(
        Feedback.complaint_type,
        func.count(Feedback.id).label('count')
    ).filter(Feedback.complaint_type.isnot(None))\
     .group_by(Feedback.complaint_type)\
     .order_by(desc('count'))\
     .limit(limit)\
     .all()
    
    top_issues = [
        {
            "type": complaint_type or "uncategorized",
            "count": count,
            "percentage": None  # Calculate if needed
        }
        for complaint_type, count in issue_data
    ]
    
    return APIResponse(
        success=True,
        message=f"Top {limit} issues",
        data=top_issues
    )

@router.get("/summary/weekly", response_model=APIResponse)
async def get_weekly_summary(
    weeks: int = Query(4, ge=1, le=12),
    db: Session = Depends(get_db)
):
    """
    Get weekly summary report.
    """
    
    summaries = []
    
    for i in range(weeks):
        end_date = datetime.now() - timedelta(days=i*7)
        start_date = end_date - timedelta(days=7)
        
        week_data = db.query(Feedback)\
                      .filter(Feedback.created_at >= start_date)\
                      .filter(Feedback.created_at <= end_date)
        
        total = week_data.count()
        
        if total > 0:
            summary = {
                "week_start": start_date.strftime("%Y-%m-%d"),
                "week_end": end_date.strftime("%Y-%m-%d"),
                "total_feedback": total,
                "positive_count": week_data.filter(Feedback.sentiment == "positive").count(),
                "negative_count": week_data.filter(Feedback.sentiment == "negative").count(),
                "urgent_count": week_data.filter(Feedback.priority.in_(["P0", "P1"])).count(),
                "avg_sentiment_score": round(week_data.filter(Feedback.sentiment_score.isnot(None)).with_entities(func.avg(Feedback.sentiment_score)).scalar() or 0, 3)
            }
            summaries.append(summary)
    
    return APIResponse(
        success=True,
        message=f"Weekly summary for last {weeks} weeks",
        data=summaries
    )