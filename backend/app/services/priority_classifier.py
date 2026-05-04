from typing import Dict, Any, List, Tuple
import re
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

class PriorityClassifier:
    """
    Classifies feedback priority based on sentiment, urgency keywords,
    complaint type, and business rules.
    """
    
    # Priority definitions
    PRIORITY_LEVELS = {
        "P0": {"name": "Critical", "response_time": "Immediate", "color": "#FF0000"},
        "P1": {"name": "High", "response_time": "24 hours", "color": "#FF6600"},
        "P2": {"name": "Medium", "response_time": "1 week", "color": "#FFCC00"},
        "P3": {"name": "Low", "response_time": "Next sprint", "color": "#00CC00"}
    }
    
    # Urgency keywords (higher weight = more urgent)
    URGENCY_KEYWORDS = {
        "urgent": 100,
        "asap": 100,
        "immediately": 90,
        "critical": 90,
        "emergency": 90,
        "broken": 80,
        "not working": 80,
        "frustrated": 70,
        "angry": 70,
        "terrible": 60,
        "worst": 60,
        "issue": 40,
        "problem": 40,
        "help": 30
    }
    
    # Complaint type weights
    COMPLAINT_TYPE_WEIGHTS = {
        "bug": 80,
        "billing": 70,
        "support": 50,
        "feature_request": 30,
        "other": 20
    }
    
    def __init__(self):
        """Initialize priority classifier"""
        logger.info("Priority classifier initialized")
    
    def classify_priority(self, 
                         sentiment: str, 
                         sentiment_score: float,
                         complaint_type: str,
                         feedback_text: str,
                         confidence: float = 0.5) -> Dict[str, Any]:
        """
        Classify feedback priority based on multiple factors.
        
        Args:
            sentiment: Classification sentiment (positive/negative/neutral/mixed)
            sentiment_score: Numeric sentiment score (0-1)
            complaint_type: Type of complaint/complaint_type
            feedback_text: Original feedback text
            confidence: Confidence in sentiment analysis
            
        Returns:
            Dictionary with priority classification
        """
        
        # Calculate priority score
        priority_score = self._calculate_priority_score(
            sentiment, sentiment_score, complaint_type, feedback_text, confidence
        )
        
        # Determine priority level
        priority = self._get_priority_level(priority_score)
        
        # Generate priority reason
        reason = self._generate_priority_reason(
            priority, sentiment, complaint_type, feedback_text, priority_score
        )
        
        # Check if urgent
        is_urgent = priority in ["P0", "P1"]
        
        return {
            "priority": priority,
            "priority_score": priority_score,
            "priority_reason": reason,
            "is_urgent": is_urgent,
            "priority_details": self.PRIORITY_LEVELS[priority]
        }
    
    def _calculate_priority_score(self, 
                                 sentiment: str, 
                                 sentiment_score: float,
                                 complaint_type: str,
                                 feedback_text: str,
                                 confidence: float) -> int:
        """
        Calculate numeric priority score (0-100, higher = more urgent).
        """
        score = 0
        
        # Factor 1: Sentiment (30% weight)
        if sentiment == "negative":
            # More negative = higher priority
            score += (1 - sentiment_score) * 30
        elif sentiment == "mixed":
            score += 15
        elif sentiment == "neutral":
            score += 5
        
        # Factor 2: Urgency keywords (40% weight)
        urgency_score = self._calculate_urgency_score(feedback_text)
        score += urgency_score * 0.4
        
        # Factor 3: Complaint type (20% weight)
        type_weight = self.COMPLAINT_TYPE_WEIGHTS.get(complaint_type, 20)
        score += type_weight * 0.2
        
        # Factor 4: Confidence (10% weight)
        # Higher confidence in negative feedback = higher priority
        if sentiment == "negative":
            score += confidence * 10
        else:
            score += (1 - confidence) * 5
        
        # Cap at 100
        return min(100, int(score))
    
    def _calculate_urgency_score(self, text: str) -> int:
        """
        Calculate urgency score based on keyword matching.
        
        Returns:
            Score between 0-100
        """
        text_lower = text.lower()
        max_score = 0
        
        for keyword, weight in self.URGENCY_KEYWORDS.items():
            if keyword in text_lower:
                max_score = max(max_score, weight)
        
        return max_score
    
    def _get_priority_level(self, score: int) -> str:
        """
        Convert numeric score to priority level.
        """
        if score >= 80:
            return "P0"
        elif score >= 60:
            return "P1"
        elif score >= 40:
            return "P2"
        else:
            return "P3"
    
    def _generate_priority_reason(self, 
                                 priority: str,
                                 sentiment: str,
                                 complaint_type: str,
                                 feedback_text: str,
                                 score: int) -> str:
        """
        Generate human-readable explanation for priority assignment.
        """
        reasons = []
        
        # Sentiment-based reason
        if sentiment == "negative":
            reasons.append("⚠️ Strong negative sentiment detected")
        elif sentiment == "mixed":
            reasons.append("⚠️ Mixed customer sentiment")
        
        # Urgency keyword reason
        urgent_keywords = self._find_urgency_keywords(feedback_text)
        if urgent_keywords:
            reasons.append(f"🔴 Urgency keywords found: {', '.join(urgent_keywords[:2])}")
        
        # Complaint type reason
        if complaint_type != "other":
            reasons.append(f"📋 Complaint type: {complaint_type}")
        
        # Priority-specific reasons
        if priority == "P0":
            reasons.insert(0, "🚨 CRITICAL - Immediate action required")
        elif priority == "P1":
            reasons.insert(0, "⚡ HIGH priority - Address within 24 hours")
        elif priority == "P2":
            reasons.insert(0, "📌 MEDIUM priority - Address within 1 week")
        else:
            reasons.insert(0, "✅ LOW priority - Address in next sprint")
        
        return " | ".join(reasons)
    
    def _find_urgency_keywords(self, text: str) -> List[str]:
        """
        Find all urgency keywords in text.
        """
        text_lower = text.lower()
        found = []
        
        for keyword in self.URGENCY_KEYWORDS.keys():
            if keyword in text_lower:
                found.append(keyword)
        
        return found
    
    def batch_classify(self, feedbacks: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Classify priority for multiple feedbacks at once.
        
        Args:
            feedbacks: List of feedback dictionaries
            
        Returns:
            List of feedback dictionaries with priority added
        """
        results = []
        
        for feedback in feedbacks:
            priority_info = self.classify_priority(
                sentiment=feedback.get("sentiment", "neutral"),
                sentiment_score=feedback.get("sentiment_score", 0.5),
                complaint_type=feedback.get("complaint_type", "other"),
                feedback_text=feedback.get("feedback_text", ""),
                confidence=feedback.get("confidence", 0.5)
            )
            
            feedback.update(priority_info)
            results.append(feedback)
        
        logger.info(f"Batch classified {len(results)} feedbacks")
        return results
    
    def get_priority_stats(self, feedbacks: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Get priority statistics for a list of feedbacks.
        
        Returns:
            Dictionary with priority distribution
        """
        stats = {
            "P0": {"count": 0, "percentage": 0},
            "P1": {"count": 0, "percentage": 0},
            "P2": {"count": 0, "percentage": 0},
            "P3": {"count": 0, "percentage": 0},
            "urgent_total": 0,
            "average_score": 0
        }
        
        total = len(feedbacks)
        if total == 0:
            return stats
        
        score_sum = 0
        
        for feedback in feedbacks:
            priority = feedback.get("priority", "P3")
            score = feedback.get("priority_score", 0)
            
            if priority in stats:
                stats[priority]["count"] += 1
                score_sum += score
        
        # Calculate percentages
        for priority in ["P0", "P1", "P2", "P3"]:
            stats[priority]["percentage"] = round((stats[priority]["count"] / total) * 100, 2)
        
        stats["urgent_total"] = stats["P0"]["count"] + stats["P1"]["count"]
        stats["average_score"] = round(score_sum / total, 2)
        stats["total_feedbacks"] = total
        
        return stats