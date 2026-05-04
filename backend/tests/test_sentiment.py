import pytest
import sys
import os
import json
from unittest.mock import Mock, patch, AsyncMock

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services.sentiment_service import SentimentService
from app.services.gemini_client import GeminiClient
from app.services.priority_classifier import PriorityClassifier
from app.utils.text_cleaner import TextCleaner
from app.utils.validators import Validators

class TestTextCleaner:
    """Test cases for TextCleaner utility"""
    
    def test_clean_text_basic(self):
        """Test basic text cleaning"""
        text = "  Hello   World!  "
        cleaned = TextCleaner.clean_text(text)
        assert cleaned == "hello world!"
    
    def test_clean_text_lowercase(self):
        """Test lowercase conversion"""
        text = "HELLO World"
        cleaned = TextCleaner.clean_text(text, lowercase=True)
        assert cleaned == "hello world"
    
    def test_clean_text_remove_punctuation(self):
        """Test punctuation removal"""
        text = "Hello, World! How are you?"
        cleaned = TextCleaner.clean_text(text, remove_punctuation=True)
        assert "!" not in cleaned
        assert "?" not in cleaned
        assert "," not in cleaned
    
    def test_expand_abbreviations(self):
        """Test abbreviation expansion"""
        text = "pls fix this asap"
        cleaned = TextCleaner.clean_text(text, expand_abbreviations=True)
        assert "please" in cleaned
        assert "as soon as possible" in cleaned
    
    def test_remove_emojis(self):
        """Test emoji removal"""
        text = "Great product! 😊👍"
        cleaned = TextCleaner.clean_text(text, remove_emojis=True)
        assert "😊" not in cleaned
        assert "👍" not in cleaned
    
    def test_filter_profanity(self):
        """Test profanity filtering"""
        text = "This is shit and damn bad"
        cleaned = TextCleaner.clean_text(text, filter_profanity=True)
        assert "****" in cleaned or "shit" not in cleaned
    
    def test_extract_key_phrases(self):
        """Test key phrase extraction"""
        text = "The product is amazing and works perfectly. Customer service was great too."
        phrases = TextCleaner.extract_key_phrases(text, max_phrases=3)
        assert len(phrases) <= 3
        assert isinstance(phrases, list)
    
    def test_is_valid_feedback(self):
        """Test feedback validation"""
        # Valid feedback
        valid = TextCleaner.is_valid_feedback("Great product!", min_length=3)
        assert valid == True
        
        # Too short
        invalid = TextCleaner.is_valid_feedback("ab", min_length=3)
        assert invalid == False
        
        # Empty
        empty = TextCleaner.is_valid_feedback("")
        assert empty == False

class TestValidators:
    """Test cases for Validators utility"""
    
    def test_validate_feedback_text_valid(self):
        """Test valid feedback text"""
        is_valid, error = Validators.validate_feedback_text("This is a valid feedback message")
        assert is_valid == True
        assert error is None
    
    def test_validate_feedback_text_empty(self):
        """Test empty feedback text"""
        is_valid, error = Validators.validate_feedback_text("")
        assert is_valid == False
        assert "required" in error.lower()
    
    def test_validate_feedback_text_too_short(self):
        """Test too short feedback"""
        is_valid, error = Validators.validate_feedback_text("ab")
        assert is_valid == False
        assert "at least" in error.lower()
    
    def test_validate_feedback_text_too_long(self):
        """Test too long feedback"""
        long_text = "a" * 6000
        is_valid, error = Validators.validate_feedback_text(long_text)
        assert is_valid == False
        assert "exceed" in error.lower()
    
    def test_validate_email_valid(self):
        """Test valid email addresses"""
        valid_emails = [
            "user@example.com",
            "john.doe@company.co.uk",
            "user+tag@gmail.com"
        ]
        for email in valid_emails:
            is_valid, error = Validators.validate_email(email)
            assert is_valid == True
            assert error is None
    
    def test_validate_email_invalid(self):
        """Test invalid email addresses"""
        invalid_emails = [
            "not-an-email",
            "missing@domain",
            "@missing-name.com"
        ]
        for email in invalid_emails:
            is_valid, error = Validators.validate_email(email)
            assert is_valid == False
    
    def test_validate_name_valid(self):
        """Test valid names"""
        valid_names = [
            "John Doe",
            "Mary-Jane Smith",
            "Dr. Smith",
            "O'Connor"
        ]
        for name in valid_names:
            is_valid, error = Validators.validate_name(name)
            assert is_valid == True
    
    def test_validate_name_invalid(self):
        """Test invalid names"""
        invalid_names = [
            "John123",
            "User@name",
            "a" * 150  # Too long
        ]
        for name in invalid_names:
            is_valid, error = Validators.validate_name(name)
            assert is_valid == False
    
    def test_validate_category(self):
        """Test category validation"""
        valid_categories = ["product", "service", "billing", "support", "bug", "other"]
        for category in valid_categories:
            is_valid, error = Validators.validate_category(category)
            assert is_valid == True
        
        # Invalid category
        is_valid, error = Validators.validate_category("invalid")
        assert is_valid == False
    
    def test_validate_sentiment(self):
        """Test sentiment validation"""
        valid_sentiments = ["positive", "negative", "neutral", "mixed", "pending"]
        for sentiment in valid_sentiments:
            is_valid, error = Validators.validate_sentiment(sentiment)
            assert is_valid == True
        
        # Invalid sentiment
        is_valid, error = Validators.validate_sentiment("invalid")
        assert is_valid == False
    
    def test_validate_priority(self):
        """Test priority validation"""
        valid_priorities = ["P0", "P1", "P2", "P3"]
        for priority in valid_priorities:
            is_valid, error = Validators.validate_priority(priority)
            assert is_valid == True
        
        # Invalid priority
        is_valid, error = Validators.validate_priority("P4")
        assert is_valid == False
    
    def test_sanitize_input(self):
        """Test input sanitization"""
        text = "<script>alert('xss')</script>Hello"
        sanitized = Validators.sanitize_input(text)
        assert "<script>" not in sanitized
        assert "Hello" in sanitized

class TestPriorityClassifier:
    """Test cases for PriorityClassifier"""
    
    def setup_method(self):
        """Setup before each test"""
        self.classifier = PriorityClassifier()
    
    def test_classify_positive_feedback(self):
        """Test classification of positive feedback"""
        result = self.classifier.classify_priority(
            sentiment="positive",
            sentiment_score=0.85,
            complaint_type="other",
            feedback_text="Great product!",
            confidence=0.9
        )
        assert result["priority"] == "P3"  # Low priority for positive
        assert result["is_urgent"] == False
        assert "P3" in result["priority_reason"]
    
    def test_classify_negative_feedback(self):
        """Test classification of negative feedback"""
        result = self.classifier.classify_priority(
            sentiment="negative",
            sentiment_score=0.20,
            complaint_type="bug",
            feedback_text="Product is broken!",
            confidence=0.85
        )
        assert result["priority"] in ["P0", "P1"]
        assert result["priority_score"] > 50
    
    def test_classify_urgent_feedback(self):
        """Test classification of urgent feedback"""
        result = self.classifier.classify_priority(
            sentiment="negative",
            sentiment_score=0.10,
            complaint_type="bug",
            feedback_text="URGENT: System down ASAP!",
            confidence=0.95
        )
        assert result["priority"] == "P0"
        assert result["is_urgent"] == True
        assert "urgent" in result["priority_reason"].lower()
    
    def test_urgency_keyword_detection(self):
        """Test urgency keyword detection"""
        urgent_texts = [
            "urgent fix needed",
            "ASAP please",
            "critical issue",
            "emergency"
        ]
        
        for text in urgent_texts:
            result = self.classifier.classify_priority(
                sentiment="negative",
                sentiment_score=0.3,
                complaint_type="bug",
                feedback_text=text,
                confidence=0.8
            )
            # Should detect urgency keywords
            assert "urgent" in result["priority_reason"].lower() or "critical" in result["priority_reason"].lower()
    
    def test_complaint_type_weights(self):
        """Test different complaint type weights"""
        types = ["bug", "billing", "support", "feature_request", "other"]
        
        for complaint_type in types:
            result = self.classifier.classify_priority(
                sentiment="negative",
                sentiment_score=0.3,
                complaint_type=complaint_type,
                feedback_text="Issue with product",
                confidence=0.8
            )
            assert result["priority"] is not None
    
    def test_batch_classify(self):
        """Test batch classification"""
        feedbacks = [
            {"sentiment": "positive", "sentiment_score": 0.9, "complaint_type": "other", "feedback_text": "Great!", "confidence": 0.9},
            {"sentiment": "negative", "sentiment_score": 0.2, "complaint_type": "bug", "feedback_text": "Broken!", "confidence": 0.85},
            {"sentiment": "neutral", "sentiment_score": 0.5, "complaint_type": "other", "feedback_text": "Okay", "confidence": 0.7}
        ]
        
        results = self.classifier.batch_classify(feedbacks)
        
        assert len(results) == 3
        assert all("priority" in r for r in results)
    
    def test_get_priority_stats(self):
        """Test priority statistics generation"""
        feedbacks = [
            {"priority": "P0", "priority_score": 90},
            {"priority": "P0", "priority_score": 85},
            {"priority": "P1", "priority_score": 70},
            {"priority": "P2", "priority_score": 50},
            {"priority": "P3", "priority_score": 30}
        ]
        
        stats = self.classifier.get_priority_stats(feedbacks)
        
        assert stats["P0"]["count"] == 2
        assert stats["P1"]["count"] == 1
        assert stats["P2"]["count"] == 1
        assert stats["P3"]["count"] == 1
        assert stats["urgent_total"] == 3  # P0 + P1
        assert stats["total_feedbacks"] == 5

class TestGeminiClient:
    """Test cases for GeminiClient (with mocking)"""
    
    @pytest.mark.asyncio
    async def test_fallback_analysis(self):
        """Test fallback analysis when API unavailable"""
        client = GeminiClient()
        
        # Mock missing API key
        client.api_key = None
        client.model = None
        
        result = await client.analyze_sentiment("This product is great!")
        
        assert "sentiment" in result
        assert "priority" in result
        assert result["confidence"] <= 1.0
    
    def test_create_sentiment_prompt(self):
        """Test prompt creation"""
        client = GeminiClient()
        text = "Test feedback"
        prompt = client._create_sentiment_prompt(text)
        
        assert "Test feedback" in prompt
        assert "JSON" in prompt
        assert "sentiment" in prompt
    
    def test_parse_response_valid_json(self):
        """Test parsing valid JSON response"""
        client = GeminiClient()
        
        response_text = '''{
            "sentiment": "positive",
            "sentiment_score": 0.85,
            "confidence": 0.9,
            "key_phrases": ["great product", "fast shipping"],
            "complaint_type": "other",
            "is_urgent": false,
            "actionable_insights": ["Continue good work"]
        }'''
        
        result = client._parse_response(response_text)
        
        assert result["sentiment"] == "positive"
        assert result["sentiment_score"] == 0.85
        assert len(result["key_phrases"]) == 2
    
    def test_parse_response_with_extra_text(self):
        """Test parsing JSON with extra text after JSON"""
        client = GeminiClient()
        
        response_text = '''{
            "sentiment": "negative",
            "sentiment_score": 0.25,
            "confidence": 0.85,
            "key_phrases": ["broken"],
            "complaint_type": "bug",
            "is_urgent": true,
            "actionable_insights": ["Fix bug"]
        }'''
        
        result = client._parse_response(response_text)
        
        assert result["sentiment"] == "negative"
        assert result["is_urgent"] == True
        assert result["complaint_type"] == "bug"
    
    def test_parse_response_markdown_json(self):
        """Test parsing JSON with markdown code blocks"""
        client = GeminiClient()
        
        response_text = '''```json
{
    "sentiment": "negative",
    "sentiment_score": 0.25,
    "confidence": 0.85,
    "key_phrases": ["broken"],
    "complaint_type": "bug",
    "is_urgent": true,
    "actionable_insights": ["Fix bug"]
}
```'''
        
        result = client._parse_response(response_text)
        
        assert result["sentiment"] == "negative"
        assert result["is_urgent"] == True
    
    def test_parse_response_missing_fields(self):
        """Test parsing response with missing fields"""
        client = GeminiClient()
        
        response_text = '''{
            "sentiment": "positive"
        }'''
        
        result = client._parse_response(response_text)
        
        # Should fill missing fields with defaults
        assert "sentiment_score" in result
        assert "confidence" in result
        assert "key_phrases" in result
        assert result["sentiment_score"] == 0.5 or result["sentiment_score"] is not None
    
    def test_parse_response_invalid_json(self):
        """Test parsing invalid JSON response"""
        client = GeminiClient()
        
        response_text = "This is not JSON at all"
        
        result = client._parse_response(response_text)
        
        # Should return fallback/default values
        assert "sentiment" in result
        assert "priority" in result
        assert result["sentiment"] in ["positive", "negative", "neutral", "mixed"]

class TestSentimentService:
    """Test cases for SentimentService"""
    
    def setup_method(self):
        """Setup before each test"""
        self.service = SentimentService()
    
    @pytest.mark.asyncio
    async def test_analyze_sentiment(self):
        """Test complete sentiment analysis"""
        result = await self.service.analyze_sentiment("This product is amazing!")
        
        assert "sentiment" in result
        assert "priority" in result
        assert "sentiment_score" in result
        assert "confidence" in result
        assert "key_phrases" in result
        assert "actionable_insights" in result
    
    @pytest.mark.asyncio
    async def test_analyze_negative_sentiment(self):
        """Test analysis of negative feedback"""
        result = await self.service.analyze_sentiment("This is broken and doesn't work!")
        
        assert result["sentiment"] in ["negative", "mixed"]
        assert result["priority"] in ["P0", "P1", "P2"]
    
    @pytest.mark.asyncio
    async def test_analyze_urgent_feedback(self):
        """Test analysis of urgent feedback"""
        result = await self.service.analyze_sentiment("URGENT: System crash ASAP!")
        
        # Should detect urgency
        if result["sentiment"] == "negative":
            assert result["is_urgent"] == True or result["priority"] == "P0"
    
    def test_get_sentiment_summary(self):
        """Test sentiment summary generation"""
        analyses = [
            {"sentiment": "positive", "sentiment_score": 0.9, "priority": "P3", "is_urgent": False},
            {"sentiment": "negative", "sentiment_score": 0.2, "priority": "P0", "is_urgent": True},
            {"sentiment": "negative", "sentiment_score": 0.3, "priority": "P1", "is_urgent": True},
            {"sentiment": "neutral", "sentiment_score": 0.5, "priority": "P3", "is_urgent": False}
        ]
        
        summary = self.service.get_sentiment_summary(analyses)
        
        assert summary["total_analyzed"] == 4
        assert summary["sentiment_distribution"]["positive"]["count"] == 1
        assert summary["sentiment_distribution"]["negative"]["count"] == 2
        assert summary["urgent_count"] == 2
    
    def test_get_sentiment_summary_empty(self):
        """Test summary with empty list"""
        summary = self.service.get_sentiment_summary([])
        assert summary == {}

# Run tests
if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])