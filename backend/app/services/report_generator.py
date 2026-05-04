from typing import List, Dict, Any, Optional
from datetime import datetime
import logging
from .priority_classifier import PriorityClassifier

logger = logging.getLogger(__name__)

class ReportGenerator:
    """
    Generates actionable reports from analyzed feedback data.
    Creates structured reports for business decision making.
    """
    
    def __init__(self):
        """Initialize report generator"""
        self.priority_classifier = PriorityClassifier()
        logger.info("✅ Report generator initialized")
    
    async def generate_sentiment_summary(self, 
                                        feedbacks: List[Any],
                                        start_date: datetime,
                                        end_date: datetime) -> Dict[str, Any]:
        """
        Generate sentiment summary report.
        
        Args:
            feedbacks: List of Feedback model objects
            start_date: Report start date
            end_date: Report end date
            
        Returns:
            Sentiment summary report data
        """
        
        total = len(feedbacks)
        
        # Calculate sentiment stats
        sentiment_stats = {
            "positive": 0,
            "negative": 0,
            "neutral": 0,
            "mixed": 0
        }
        
        total_score = 0
        
        for feedback in feedbacks:
            sentiment = feedback.sentiment
            if sentiment in sentiment_stats:
                sentiment_stats[sentiment] += 1
            
            if feedback.sentiment_score:
                total_score += feedback.sentiment_score
        
        avg_score = total_score / total if total > 0 else 0
        
        # Get top negative feedbacks (for action items)
        negative_feedbacks = [f for f in feedbacks if f.sentiment == "negative"]
        negative_feedbacks.sort(key=lambda x: x.sentiment_score if x.sentiment_score else 0)
        top_negative = negative_feedbacks[:5]
        
        report = {
            "title": f"Sentiment Summary Report - {start_date.strftime('%Y-%m-%d')} to {end_date.strftime('%Y-%m-%d')}",
            "description": "Overview of customer sentiment trends and key insights",
            "generated_at": datetime.now().isoformat(),
            "date_range": {
                "start": start_date.isoformat(),
                "end": end_date.isoformat()
            },
            "total_feedbacks": total,
            "sentiment_stats": {
                "distribution": sentiment_stats,
                "percentages": {
                    k: round((v / total) * 100, 2) if total > 0 else 0
                    for k, v in sentiment_stats.items()
                },
                "average_sentiment_score": round(avg_score, 3)
            },
            "key_findings": self._generate_key_findings(feedbacks),
            "top_negative_feedbacks": [
                {
                    "id": f.id,
                    "text": f.feedback_text[:200],
                    "score": f.sentiment_score,
                    "priority": f.priority
                }
                for f in top_negative
            ],
            "recommendations": self._generate_recommendations(feedbacks)
        }
        
        return report
    
    async def generate_priority_report(self,
                                      feedbacks: List[Any],
                                      start_date: datetime,
                                      end_date: datetime) -> Dict[str, Any]:
        """
        Generate priority-based actionable report.
        
        Args:
            feedbacks: List of Feedback model objects
            start_date: Report start date
            end_date: Report end date
            
        Returns:
            Priority report with action items
        """
        
        # Group by priority
        priority_groups = {
            "P0": [],
            "P1": [],
            "P2": [],
            "P3": []
        }
        
        for feedback in feedbacks:
            priority = feedback.priority or "P3"
            if priority in priority_groups:
                priority_groups[priority].append(feedback)
        
        report = {
            "title": f"Actionable Priority Report - {start_date.strftime('%Y-%m-%d')} to {end_date.strftime('%Y-%m-%d')}",
            "description": "Prioritized list of customer feedback requiring action",
            "generated_at": datetime.now().isoformat(),
            "date_range": {
                "start": start_date.isoformat(),
                "end": end_date.isoformat()
            },
            "priority_summary": {
                "P0": {"count": len(priority_groups["P0"]), "action": "IMMEDIATE ACTION REQUIRED"},
                "P1": {"count": len(priority_groups["P1"]), "action": "Address within 24 hours"},
                "P2": {"count": len(priority_groups["P2"]), "action": "Address within 1 week"},
                "P3": {"count": len(priority_groups["P3"]), "action": "Address in next sprint"}
            },
            "urgent_actions": self._get_urgent_actions(priority_groups["P0"] + priority_groups["P1"]),
            "high_priority_feedbacks": [
                {
                    "id": f.id,
                    "text": f.feedback_text[:150],
                    "priority_reason": f.priority_reason,
                    "actionable_insights": f.actionable_insights if isinstance(f.actionable_insights, list) else [],
                    "created_at": f.created_at.isoformat() if f.created_at else None
                }
                for f in priority_groups["P0"] + priority_groups["P1"]
            ][:10],  # Top 10 urgent issues
            "actionable_items": self._extract_actionable_items(feedbacks)
        }
        
        return report
    
    async def generate_detailed_analysis(self,
                                        feedbacks: List[Any],
                                        start_date: datetime,
                                        end_date: datetime,
                                        include_insights: bool = True) -> Dict[str, Any]:
        """
        Generate detailed analysis report with deep insights.
        
        Args:
            feedbacks: List of Feedback model objects
            start_date: Report start date
            end_date: Report end date
            include_insights: Whether to include actionable insights
            
        Returns:
            Detailed analysis report
        """
        
        # Gather all insights
        all_key_phrases = []
        all_actionable_insights = []
        
        for feedback in feedbacks:
            if feedback.key_phrases:
                try:
                    import json
                    phrases = json.loads(feedback.key_phrases) if isinstance(feedback.key_phrases, str) else feedback.key_phrases
                    all_key_phrases.extend(phrases)
                except:
                    pass
            
            if feedback.actionable_insights and include_insights:
                try:
                    insights = json.loads(feedback.actionable_insights) if isinstance(feedback.actionable_insights, str) else feedback.actionable_insights
                    all_actionable_insights.extend(insights)
                except:
                    pass
        
        # Get most common complaint types
        complaint_types = {}
        for feedback in feedbacks:
            ct = feedback.complaint_type or "other"
            complaint_types[ct] = complaint_types.get(ct, 0) + 1
        
        # Get feedback trend by day
        daily_trend = self._calculate_daily_trend(feedbacks)
        
        report = {
            "title": f"Detailed Analysis Report - {start_date.strftime('%Y-%m-%d')} to {end_date.strftime('%Y-%m-%d')}",
            "description": "Comprehensive analysis of customer feedback with actionable insights",
            "generated_at": datetime.now().isoformat(),
            "date_range": {
                "start": start_date.isoformat(),
                "end": end_date.isoformat()
            },
            "total_feedbacks": len(feedbacks),
            "complaint_type_distribution": complaint_types,
            "common_key_phrases": self._get_common_phrases(all_key_phrases, 10),
            "daily_trend": daily_trend,
            "top_insights": list(set(all_actionable_insights))[:20] if include_insights else [],
            "recommendations": self._generate_detailed_recommendations(feedbacks, complaint_types)
        }
        
        return report
    
    def _generate_key_findings(self, feedbacks: List[Any]) -> List[str]:
        """Generate key findings from feedback data"""
        findings = []
        
        total = len(feedbacks)
        if total == 0:
            return ["No feedback data available"]
        
        # Calculate percentages
        negative_count = sum(1 for f in feedbacks if f.sentiment == "negative")
        positive_count = sum(1 for f in feedbacks if f.sentiment == "positive")
        urgent_count = sum(1 for f in feedbacks if f.priority in ["P0", "P1"])
        
        negative_pct = (negative_count / total) * 100
        positive_pct = (positive_count / total) * 100
        
        if negative_pct > 50:
            findings.append(f"⚠️ High negative sentiment: {negative_pct:.1f}% of feedback is negative")
        elif positive_pct > 50:
            findings.append(f"✅ Strong positive sentiment: {positive_pct:.1f}% of feedback is positive")
        
        if urgent_count > 0:
            findings.append(f"🚨 {urgent_count} urgent issues require immediate attention")
        
        # Check for trends
        recent_negative = sum(1 for f in feedbacks[-10:] if f.sentiment == "negative") if len(feedbacks) >= 10 else 0
        if recent_negative >= 7:
            findings.append("📈 Increasing negative sentiment trend in recent feedback")
        
        return findings if findings else ["No significant patterns detected"]
    
    def _generate_recommendations(self, feedbacks: List[Any]) -> List[str]:
        """Generate actionable recommendations"""
        recommendations = []
        
        # Count issues by type
        bug_count = sum(1 for f in feedbacks if f.complaint_type == "bug")
        billing_count = sum(1 for f in feedbacks if f.complaint_type == "billing")
        support_count = sum(1 for f in feedbacks if f.complaint_type == "support")
        
        if bug_count > 5:
            recommendations.append(f"🔧 Address {bug_count} reported bugs - highest impact issues first")
        
        if billing_count > 3:
            recommendations.append(f"💰 Review billing process - {billing_count} customer complaints")
        
        if support_count > 5:
            recommendations.append(f"🎯 Improve customer support - high volume of support requests")
        
        # Priority-based recommendations
        p0_count = sum(1 for f in feedbacks if f.priority == "P0")
        if p0_count > 0:
            recommendations.append(f"🚨 CRITICAL: Resolve {p0_count} P0 issues immediately")
        
        # Default recommendation
        if not recommendations:
            recommendations.append("Continue monitoring customer feedback trends")
        
        return recommendations
    
    def _get_urgent_actions(self, urgent_feedbacks: List[Any]) -> List[Dict[str, Any]]:
        """Extract urgent action items"""
        actions = []
        
        for feedback in urgent_feedbacks[:5]:  # Top 5 urgent
            action = {
                "feedback_id": feedback.id,
                "summary": feedback.feedback_text[:100],
                "priority": feedback.priority,
                "reason": feedback.priority_reason,
                "suggested_action": "Review and address immediately"
            }
            
            # Extract action from insights if available
            if feedback.actionable_insights:
                try:
                    import json
                    insights = json.loads(feedback.actionable_insights) if isinstance(feedback.actionable_insights, str) else feedback.actionable_insights
                    if insights:
                        action["suggested_action"] = insights[0]
                except:
                    pass
            
            actions.append(action)
        
        return actions
    
    def _extract_actionable_items(self, feedbacks: List[Any]) -> List[Dict[str, Any]]:
        """Extract all actionable items from feedback"""
        items = []
        
        for feedback in feedbacks:
            if feedback.actionable_insights:
                try:
                    import json
                    insights = json.loads(feedback.actionable_insights) if isinstance(feedback.actionable_insights, str) else feedback.actionable_insights
                    
                    for insight in insights:
                        items.append({
                            "feedback_id": feedback.id,
                            "insight": insight,
                            "priority": feedback.priority,
                            "sentiment": feedback.sentiment
                        })
                except:
                    pass
        
        # Sort by priority
        priority_order = {"P0": 0, "P1": 1, "P2": 2, "P3": 3}
        items.sort(key=lambda x: priority_order.get(x.get("priority", "P3"), 4))
        
        return items[:20]  # Top 20 actionable items
    
    def _get_common_phrases(self, phrases: List[str], limit: int) -> List[Dict[str, Any]]:
        """Get most common key phrases"""
        from collections import Counter
        
        phrase_counts = Counter(phrases)
        common = phrase_counts.most_common(limit)
        
        return [{"phrase": phrase, "count": count} for phrase, count in common]
    
    def _calculate_daily_trend(self, feedbacks: List[Any]) -> List[Dict[str, Any]]:
        """Calculate daily feedback trend"""
        from collections import defaultdict
        
        daily_data = defaultdict(lambda: {"positive": 0, "negative": 0, "neutral": 0, "total": 0})
        
        for feedback in feedbacks:
            if feedback.created_at:
                date = feedback.created_at.date().isoformat()
                daily_data[date][feedback.sentiment] += 1
                daily_data[date]["total"] += 1
        
        # Convert to list and sort by date
        trend = [
            {
                "date": date,
                "positive": data["positive"],
                "negative": data["negative"],
                "neutral": data["neutral"],
                "total": data["total"]
            }
            for date, data in sorted(daily_data.items())
        ]
        
        return trend[-30:]  # Last 30 days
    
    def _generate_detailed_recommendations(self, 
                                          feedbacks: List[Any], 
                                          complaint_types: Dict[str, int]) -> List[str]:
        """Generate detailed recommendations based on analysis"""
        recommendations = []
        
        total = len(feedbacks)
        
        # Product-related recommendations
        if complaint_types.get("bug", 0) > total * 0.3:
            recommendations.append("🔧 PRIORITY: Implement bug fixing sprint - 30%+ feedback are bug reports")
        
        # Feature request recommendations
        if complaint_types.get("feature_request", 0) > 5:
            recommendations.append("💡 Consider top feature requests for next roadmap")
        
        # Support recommendations
        if complaint_types.get("support", 0) > total * 0.2:
            recommendations.append("🎓 Enhance self-service documentation to reduce support tickets")
        
        # Billing recommendations
        if complaint_types.get("billing", 0) > 3:
            recommendations.append("💰 Review and simplify billing process - recurring complaints")
        
        if not recommendations:
            recommendations.append("✅ Current feedback patterns are healthy - continue monitoring")
        
        return recommendations