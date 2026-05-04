from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, between, func
from typing import Optional
from datetime import datetime, timedelta
import json

from ..database import get_db
from ..models import Feedback, Report
from ..schemas import (
    ReportRequest, ReportResponse, APIResponse
)
from ..services.report_generator import ReportGenerator

router = APIRouter()

# Initialize report generator
report_generator = ReportGenerator()

@router.post("/generate", response_model=APIResponse, status_code=status.HTTP_201_CREATED)
async def generate_report(
    report_request: ReportRequest,
    db: Session = Depends(get_db)
):
    """
    Generate a new report based on feedback data.
    
    - **report_type**: sentiment_summary, priority_report, or detailed_analysis
    - **date_range_start**: Start date for report (optional)
    - **date_range_end**: End date for report (optional)
    - **include_actionable_insights**: Include action items in report
    """
    
    # Build date filters
    start_date = report_request.date_range_start or (datetime.now() - timedelta(days=30))
    end_date = report_request.date_range_end or datetime.now()
    
    # Query feedback in date range
    query = db.query(Feedback).filter(
        and_(
            Feedback.created_at >= start_date,
            Feedback.created_at <= end_date,
            Feedback.is_processed == True
        )
    )
    
    feedbacks = query.all()
    
    if not feedbacks:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No feedback found in the specified date range"
        )
    
    # Generate report based on type
    if report_request.report_type == "sentiment_summary":
        report_data = await report_generator.generate_sentiment_summary(
            feedbacks, start_date, end_date
        )
    elif report_request.report_type == "priority_report":
        report_data = await report_generator.generate_priority_report(
            feedbacks, start_date, end_date
        )
    else:  # detailed_analysis
        report_data = await report_generator.generate_detailed_analysis(
            feedbacks, start_date, end_date, 
            include_insights=report_request.include_actionable_insights
        )
    
    # Calculate metrics
    total = len(feedbacks)
    positive_count = sum(1 for f in feedbacks if f.sentiment == "positive")
    negative_count = sum(1 for f in feedbacks if f.sentiment == "negative")
    neutral_count = sum(1 for f in feedbacks if f.sentiment == "neutral")
    mixed_count = sum(1 for f in feedbacks if f.sentiment == "mixed")
    
    # Save report to database
    new_report = Report(
        title=report_data["title"],
        description=report_data.get("description", ""),
        report_data=json.dumps(report_data),
        report_type=report_request.report_type,
        date_range_start=start_date,
        date_range_end=end_date,
        total_feedbacks=total,
        positive_count=positive_count,
        negative_count=negative_count,
        neutral_count=neutral_count,
        mixed_count=mixed_count
    )
    
    db.add(new_report)
    db.commit()
    db.refresh(new_report)
    
    return APIResponse(
        success=True,
        message=f"Report generated successfully",
        data=ReportResponse(**new_report.to_dict())
    )

@router.get("/", response_model=APIResponse)
async def get_all_reports(
    limit: int = Query(50, ge=1, le=200),
    report_type: Optional[str] = Query(None, description="Filter by report type"),
    db: Session = Depends(get_db)
):
    """
    Get all generated reports with optional filtering.
    """
    
    query = db.query(Report)
    
    if report_type:
        query = query.filter(Report.report_type == report_type)
    
    reports = query.order_by(Report.created_at.desc()).limit(limit).all()
    
    reports_data = [ReportResponse(**r.to_dict()) for r in reports]
    
    return APIResponse(
        success=True,
        message=f"Found {len(reports_data)} reports",
        data=reports_data
    )

@router.get("/{report_id}", response_model=APIResponse)
async def get_report_by_id(
    report_id: int,
    db: Session = Depends(get_db)
):
    """
    Get specific report by ID.
    """
    
    report = db.query(Report).filter(Report.id == report_id).first()
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Report with ID {report_id} not found"
        )
    
    return APIResponse(
        success=True,
        message="Report retrieved successfully",
        data=ReportResponse(**report.to_dict())
    )

@router.delete("/{report_id}", response_model=APIResponse)
async def delete_report(
    report_id: int,
    db: Session = Depends(get_db)
):
    """
    Delete a report by ID.
    """
    
    report = db.query(Report).filter(Report.id == report_id).first()
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Report with ID {report_id} not found"
        )
    
    db.delete(report)
    db.commit()
    
    return APIResponse(
        success=True,
        message=f"Report with ID {report_id} deleted successfully",
        data=None
    )

@router.get("/export/{report_id}/json", response_model=APIResponse)
async def export_report_json(
    report_id: int,
    db: Session = Depends(get_db)
):
    """
    Export report as JSON data.
    """
    
    report = db.query(Report).filter(Report.id == report_id).first()
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Report with ID {report_id} not found"
        )
    
    export_data = {
        "exported_at": datetime.now().isoformat(),
        "report": report.to_dict()
    }
    
    return APIResponse(
        success=True,
        message="Report exported successfully",
        data=export_data
    )

@router.post("/compare", response_model=APIResponse)
async def compare_reports(
    report_id_1: int = Query(...),
    report_id_2: int = Query(...),
    db: Session = Depends(get_db)
):
    """
    Compare two reports to see trends and changes.
    """
    
    report1 = db.query(Report).filter(Report.id == report_id_1).first()
    report2 = db.query(Report).filter(Report.id == report_id_2).first()
    
    if not report1 or not report2:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="One or both reports not found"
        )
    
    # Calculate differences
    comparison = {
        "report1": {
            "id": report1.id,
            "created_at": report1.created_at.isoformat(),
            "total_feedbacks": report1.total_feedbacks,
            "positive_percentage": (report1.positive_count / report1.total_feedbacks * 100) if report1.total_feedbacks > 0 else 0,
            "negative_percentage": (report1.negative_count / report1.total_feedbacks * 100) if report1.total_feedbacks > 0 else 0
        },
        "report2": {
            "id": report2.id,
            "created_at": report2.created_at.isoformat(),
            "total_feedbacks": report2.total_feedbacks,
            "positive_percentage": (report2.positive_count / report2.total_feedbacks * 100) if report2.total_feedbacks > 0 else 0,
            "negative_percentage": (report2.negative_count / report2.total_feedbacks * 100) if report2.total_feedbacks > 0 else 0
        },
        "changes": {
            "total_feedback_change": report2.total_feedbacks - report1.total_feedbacks,
            "positive_percentage_change": round(
                ((report2.positive_count / report2.total_feedbacks if report2.total_feedbacks > 0 else 0) - 
                 (report1.positive_count / report1.total_feedbacks if report1.total_feedbacks > 0 else 0)) * 100, 2
            ),
            "negative_percentage_change": round(
                ((report2.negative_count / report2.total_feedbacks if report2.total_feedbacks > 0 else 0) - 
                 (report1.negative_count / report1.total_feedbacks if report1.total_feedbacks > 0 else 0)) * 100, 2
            )
        }
    }
    
    return APIResponse(
        success=True,
        message="Reports compared successfully",
        data=comparison
    )

@router.get("/summary/latest", response_model=APIResponse)
async def get_latest_report_dashboard(
    db: Session = Depends(get_db)
):
    """
    Get latest report summary for dashboard.
    """
    
    latest_report = db.query(Report).order_by(Report.created_at.desc()).first()
    
    if not latest_report:
        return APIResponse(
            success=True,
            message="No reports found",
            data=None
        )
    
    # Also get previous report for comparison
    previous_report = db.query(Report)\
                        .filter(Report.id != latest_report.id)\
                        .order_by(Report.created_at.desc())\
                        .first()
    
    report_summary = {
        "latest_report": ReportResponse(**latest_report.to_dict()),
        "previous_report": ReportResponse(**previous_report.to_dict()) if previous_report else None,
        "has_comparison": previous_report is not None
    }
    
    return APIResponse(
        success=True,
        message="Latest report summary",
        data=report_summary
    )

@router.post("/generate/auto", response_model=APIResponse)
async def generate_auto_report(
    db: Session = Depends(get_db)
):
    """
    Automatically generate a report for the last 30 days.
    Convenience endpoint for quick reporting.
    """
    
    end_date = datetime.now()
    start_date = end_date - timedelta(days=30)
    
    report_request = ReportRequest(
        report_type="sentiment_summary",
        date_range_start=start_date,
        date_range_end=end_date,
        include_actionable_insights=True
    )
    
    # Call the generate endpoint logic
    query = db.query(Feedback).filter(
        and_(
            Feedback.created_at >= start_date,
            Feedback.created_at <= end_date,
            Feedback.is_processed == True
        )
    )
    
    feedbacks = query.all()
    
    if not feedbacks:
        return APIResponse(
            success=False,
            message="No feedback found in last 30 days",
            data=None
        )
    
    report_data = await report_generator.generate_sentiment_summary(
        feedbacks, start_date, end_date
    )
    
    total = len(feedbacks)
    positive_count = sum(1 for f in feedbacks if f.sentiment == "positive")
    negative_count = sum(1 for f in feedbacks if f.sentiment == "negative")
    neutral_count = sum(1 for f in feedbacks if f.sentiment == "neutral")
    mixed_count = sum(1 for f in feedbacks if f.sentiment == "mixed")
    
    new_report = Report(
        title=f"Auto Report - {start_date.strftime('%Y-%m-%d')} to {end_date.strftime('%Y-%m-%d')}",
        description="Automatically generated 30-day sentiment summary report",
        report_data=json.dumps(report_data),
        report_type="sentiment_summary",
        date_range_start=start_date,
        date_range_end=end_date,
        total_feedbacks=total,
        positive_count=positive_count,
        negative_count=negative_count,
        neutral_count=neutral_count,
        mixed_count=mixed_count
    )
    
    db.add(new_report)
    db.commit()
    db.refresh(new_report)
    
    return APIResponse(
        success=True,
        message="Auto-generated report created successfully",
        data=ReportResponse(**new_report.to_dict())
    )