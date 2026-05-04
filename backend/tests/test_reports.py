import pytest
import sys
import os
import json
from datetime import datetime, timedelta
from unittest.mock import Mock, patch

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services.report_generator import ReportGenerator
from app.services.priority_classifier import PriorityClassifier

class MockFeedback:
    """Mock Feedback model for testing"""
    
    def __init__(self, id, text, sentiment, score, priority, complaint_type, created_at=None):
        self.id = id
        self.feedback_text = text
        self.sentiment = sentiment
        self.sentiment_score = score
        self.priority = priority
        self.complaint_type = complaint_type
        self.priority_reason = f"Priority {priority} reason"
        self.is_urgent = priority in ["P0", "P1"]
        self.is_processed = True
        self.created_at = created_at or datetime.now()
        self.updated_at = datetime.now()
        
        # Mock JSON fields
        self.key_phrases = json.dumps([f"phrase_{id}_1", f"phrase_{id}_2"])
        self.actionable_insights = json.dumps([f"action_{id}_1", f"action_{id}_2"])

class TestReportGenerator:
    """Test cases for ReportGenerator"""
    
    def setup_method(self):
        """Setup before each test"""
        self.generator = ReportGenerator()
        self.sample_feedbacks = self._create_sample_feedbacks()
        self.start_date = datetime.now() - timedelta(days=30)
        self.end_date = datetime.now()
    
    def _create_sample_feedbacks(self):
        """Create sample feedback data for testing"""
        feedbacks = [
            MockFeedback(1, "Great product!", "positive", 0.85, "P3", "other"),
            MockFeedback(2, "App keeps crashing", "negative", 0.15, "P0", "bug"),
            MockFeedback(3, "Billing error charged twice", "negative", 0.20, "P1", "billing"),
            MockFeedback(4, "Good but slow shipping", "mixed", 0.55, "P2", "service"),
            MockFeedback(5, "Love the new features", "positive", 0.90, "P3", "feature_request"),
            MockFeedback(6, "Support ignored my emails", "negative", 0.10, "P1", "support"),
            MockFeedback(7, "UI is confusing", "negative", 0.35, "P2", "bug"),
            MockFeedback(8, "Everything works fine", "neutral", 0.50, "P3", "other"),
            MockFeedback(9, "Security concern", "negative", 0.40, "P1", "support"),
            MockFeedback(10, "Add export feature please", "neutral", 0.60, "P2", "feature_request")
        ]
        return feedbacks
    
    @pytest.mark.asyncio
    async def test_generate_sentiment_summary(self):
        """Test generating sentiment summary report"""
        report = await self.generator.generate_sentiment_summary(
            self.sample_feedbacks,
            self.start_date,
            self.end_date
        )
        
        assert "title" in report
        assert "Sentiment Summary" in report["title"]
        assert "total_feedbacks" in report
        assert report["total_feedbacks"] == len(self.sample_feedbacks)
        assert "sentiment_stats" in report
        assert "key_findings" in report
        assert "recommendations" in report
    
    @pytest.mark.asyncio
    async def test_generate_priority_report(self):
        """Test generating priority-based report"""
        report = await self.generator.generate_priority_report(
            self.sample_feedbacks,
            self.start_date,
            self.end_date
        )
        
        assert "title" in report
        assert "Priority Report" in report["title"]
        assert "priority_summary" in report
        assert "P0" in report["priority_summary"]
        assert "P1" in report["priority_summary"]
        assert "urgent_actions" in report
        assert "high_priority_feedbacks" in report
    
    @pytest.mark.asyncio
    async def test_generate_detailed_analysis(self):
        """Test generating detailed analysis report"""
        report = await self.generator.generate_detailed_analysis(
            self.sample_feedbacks,
            self.start_date,
            self.end_date,
            include_insights=True
        )
        
        assert "title" in report
        assert "Detailed Analysis" in report["title"]
        assert "complaint_type_distribution" in report
        assert "common_key_phrases" in report
        assert "daily_trend" in report
        assert "recommendations" in report
    
    def test_generate_key_findings(self):
        """Test key findings generation"""
        findings = self.generator._generate_key_findings(self.sample_feedbacks)
        
        assert isinstance(findings, list)
        assert len(findings) > 0
        # Should find negative sentiment and urgent issues
        assert any("negative" in f.lower() for f in findings)
    
    def test_generate_recommendations(self):
        """Test recommendations generation"""
        recommendations = self.generator._generate_recommendations(self.sample_feedbacks)
        
        assert isinstance(recommendations, list)
        # Should include bug-related recommendations
        assert any("bug" in r.lower() or "support" in r.lower() for r in recommendations)
    
    def test_get_urgent_actions(self):
        """Test urgent actions extraction"""
        urgent_feedbacks = [f for f in self.sample_feedbacks if f.priority in ["P0", "P1"]]
        actions = self.generator._get_urgent_actions(urgent_feedbacks)
        
        assert isinstance(actions, list)
        for action in actions:
            assert "feedback_id" in action
            assert "priority" in action
            assert "suggested_action" in action
    
    def test_extract_actionable_items(self):
        """Test actionable items extraction"""
        items = self.generator._extract_actionable_items(self.sample_feedbacks)
        
        assert isinstance(items, list)
        # Should extract items from actionable_insights
        assert len(items) > 0
        for item in items:
            assert "feedback_id" in item
            assert "insight" in item
            assert "priority" in item
    
    def test_get_common_phrases(self):
        """Test common phrases extraction"""
        phrases = ["great", "good", "great", "amazing", "good", "great"]
        common = self.generator._get_common_phrases(phrases, limit=2)
        
        assert isinstance(common, list)
        assert len(common) <= 2
        if common:
            assert "phrase" in common[0]
            assert "count" in common[0]
    
    def test_calculate_daily_trend(self):
        """Test daily trend calculation"""
        trend = self.generator._calculate_daily_trend(self.sample_feedbacks)
        
        assert isinstance(trend, list)
        if trend:
            assert "date" in trend[0]
            assert "positive" in trend[0]
            assert "negative" in trend[0]
    
    def test_generate_detailed_recommendations(self):
        """Test detailed recommendations generation"""
        # Create complaint type distribution
        complaint_types = {
            "bug": 3,
            "billing": 1,
            "support": 2,
            "feature_request": 2,
            "other": 2
        }
        
        recommendations = self.generator._generate_detailed_recommendations(
            self.sample_feedbacks,
            complaint_types
        )
        
        assert isinstance(recommendations, list)
        # Should include bug-related recommendation
        assert any("bug" in r.lower() for r in recommendations)
    
    def test_empty_feedbacks_handling(self):
        """Test handling empty feedback list"""
        empty_feedbacks = []
        
        findings = self.generator._generate_key_findings(empty_feedbacks)
        assert findings == ["No feedback data available"]
        
        recommendations = self.generator._generate_recommendations(empty_feedbacks)
        assert "monitoring" in recommendations[0].lower()
    
    @pytest.mark.asyncio
    async def test_report_date_range(self):
        """Test report date range is correctly set"""
        start = datetime.now() - timedelta(days=7)
        end = datetime.now()
        
        report = await self.generator.generate_sentiment_summary(
            self.sample_feedbacks,
            start,
            end
        )
        
        assert report["date_range"]["start"] == start.isoformat()
        assert report["date_range"]["end"] == end.isoformat()
    
    def test_priority_stats_calculation(self):
        """Test priority statistics calculation"""
        stats = self.generator.priority_classifier.get_priority_stats(
            [{"priority": f.priority, "priority_score": 50} for f in self.sample_feedbacks]
        )
        
        assert "P0" in stats
        assert "P1" in stats
        assert "P2" in stats
        assert "P3" in stats
        assert stats["total_feedbacks"] == len(self.sample_feedbacks)

class TestIntegrationWithPriorityClassifier:
    """Integration tests between ReportGenerator and PriorityClassifier"""
    
    def setup_method(self):
        """Setup before each test"""
        self.generator = ReportGenerator()
        self.classifier = PriorityClassifier()
    
    def test_priority_based_reporting(self):
        """Test priority classification integrates with reporting"""
        # Create test feedbacks with raw data
        test_data = [
            {"sentiment": "negative", "sentiment_score": 0.1, "complaint_type": "bug", 
             "feedback_text": "URGENT crash", "confidence": 0.9},
            {"sentiment": "negative", "sentiment_score": 0.3, "complaint_type": "billing",
             "feedback_text": "Wrong charge", "confidence": 0.85},
            {"sentiment": "positive", "sentiment_score": 0.9, "complaint_type": "other",
             "feedback_text": "Great app", "confidence": 0.95}
        ]
        
        # Classify priorities
        classified = self.classifier.batch_classify(test_data)
        
        # Verify urgent count
        urgent_count = sum(1 for item in classified if item.get("priority") in ["P0", "P1"])
        assert urgent_count >= 1  # At least one urgent item

class TestEdgeCases:
    """Test edge cases and error handling"""
    
    def setup_method(self):
        """Setup before each test"""
        self.generator = ReportGenerator()
    
    @pytest.mark.asyncio
    async def test_very_long_feedback(self):
        """Test handling of very long feedback"""
        long_text = "a" * 10000
        feedbacks = [
            MockFeedback(1, long_text, "neutral", 0.5, "P3", "other")
        ]
        
        report = await self.generator.generate_sentiment_summary(
            feedbacks,
            datetime.now() - timedelta(days=1),
            datetime.now()
        )
        
        assert report["total_feedbacks"] == 1
    
    @pytest.mark.asyncio
    async def test_special_characters_in_feedback(self):
        """Test handling of special characters"""
        special_text = "🎉 Product 👍 is @#$% amazing! 😊"
        feedbacks = [
            MockFeedback(1, special_text, "positive", 0.8, "P3", "other")
        ]
        
        report = await self.generator.generate_sentiment_summary(
            feedbacks,
            datetime.now() - timedelta(days=1),
            datetime.now()
        )
        
        assert report["total_feedbacks"] == 1
    
    def test_no_actionable_insights(self):
        """Test handling feedback without actionable insights"""
        feedback = MockFeedback(1, "Just saying hi", "neutral", 0.5, "P3", "other")
        feedback.actionable_insights = json.dumps([])
        
        items = self.generator._extract_actionable_items([feedback])
        
        assert items == []  # No items to extract
    
    def test_malformed_json_in_fields(self):
        """Test handling malformed JSON in fields"""
        feedback = MockFeedback(1, "Test", "neutral", 0.5, "P3", "other")
        feedback.key_phrases = "invalid json {"
        feedback.actionable_insights = "not json"
        
        # Should not crash
        items = self.generator._extract_actionable_items([feedback])
        assert isinstance(items, list)

# Run tests
if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])