from typing import Dict, Any, Optional, List
import logging
from .gemini_client import GeminiClient
from .priority_classifier import PriorityClassifier

logger = logging.getLogger(__name__)

class SentimentService:
    """
    Main service for sentiment analysis orchestration.
    Combines Gemini API for sentiment with priority classification.
    """
    
    def __init__(self):
        """Initialize sentiment service with clients"""
        self.gemini_client = GeminiClient()
        self.priority_classifier = PriorityClassifier()
        logger.info("✅ Sentiment service initialized")
    
    async def analyze_sentiment(self, feedback_text: str) -> Dict[str, Any]:
        """
        Complete sentiment analysis pipeline.
        
        Steps:
        1. Get AI analysis from Gemini
        2. Refine priority classification
        3. Add business rules
        4. Return enriched result
        
        Args:
            feedback_text: Customer feedback text
            
        Returns:
            Complete analysis with sentiment and priority
        """
        
        # Step 1: Get sentiment analysis from Gemini
        logger.info(f"Analyzing feedback: {feedback_text[:100]}...")
        analysis = await self.gemini_client.analyze_sentiment(feedback_text)
        
        # Step 2: Refine priority with business rules
        priority_info = self.priority_classifier.classify_priority(
            sentiment=analysis.get("sentiment", "neutral"),
            sentiment_score=analysis.get("sentiment_score", 0.5),
            complaint_type=analysis.get("complaint_type", "other"),
            feedback_text=feedback_text,
            confidence=analysis.get("confidence", 0.5)
        )
        
        # Step 3: Merge results
        final_result = {
            **analysis,
            **priority_info
        }
        
        # Step 4: Add metadata
        final_result["feedback_length"] = len(feedback_text)
        final_result["analysis_timestamp"] = "now"  # Will be set by caller
        
        logger.info(f"Analysis complete: Sentiment={final_result['sentiment']}, Priority={final_result['priority']}")
        
        return final_result
    
    async def batch_analyze(self, feedbacks: List[str]) -> List[Dict[str, Any]]:
        """
        Analyze multiple feedbacks in batch.
        
        Args:
            feedbacks: List of feedback texts
            
        Returns:
            List of analysis results
        """
        results = []
        
        for i, text in enumerate(feedbacks):
            logger.info(f"Processing {i+1}/{len(feedbacks)}")
            result = await self.analyze_sentiment(text)
            results.append(result)
        
        logger.info(f"Batch analysis completed for {len(results)} items")
        return results
    
    def get_sentiment_summary(self, analyses: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Generate summary statistics from multiple analyses.
        
        Args:
            analyses: List of sentiment analysis results
            
        Returns:
            Summary statistics
        """
        if not analyses:
            return {}
        
        total = len(analyses)
        
        # Count sentiments
        sentiment_counts = {
            "positive": 0,
            "negative": 0,
            "neutral": 0,
            "mixed": 0
        }
        
        # Count priorities
        priority_counts = {
            "P0": 0,
            "P1": 0,
            "P2": 0,
            "P3": 0
        }
        
        total_score = 0
        urgent_count = 0
        
        for analysis in analyses:
            sentiment = analysis.get("sentiment", "neutral")
            priority = analysis.get("priority", "P3")
            score = analysis.get("sentiment_score", 0.5)
            is_urgent = analysis.get("is_urgent", False)
            
            if sentiment in sentiment_counts:
                sentiment_counts[sentiment] += 1
            
            if priority in priority_counts:
                priority_counts[priority] += 1
            
            total_score += score
            
            if is_urgent:
                urgent_count += 1
        
        summary = {
            "total_analyzed": total,
            "sentiment_distribution": {
                k: {
                    "count": v,
                    "percentage": round((v / total) * 100, 2)
                }
                for k, v in sentiment_counts.items()
            },
            "priority_distribution": {
                k: {
                    "count": v,
                    "percentage": round((v / total) * 100, 2)
                }
                for k, v in priority_counts.items()
            },
            "average_sentiment_score": round(total_score / total, 3),
            "urgent_count": urgent_count,
            "urgent_percentage": round((urgent_count / total) * 100, 2)
        }
        
        return summary