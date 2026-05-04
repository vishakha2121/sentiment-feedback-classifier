import google.generativeai as genai
from typing import Dict, Any, Optional, List
import json
import logging
import re
from ..config import config

# Setup logging
logger = logging.getLogger(__name__)

class GeminiClient:
    """
    Client for interacting with Google's Gemini API.
    Handles API calls, retries, and response parsing.
    Works on CPU-only laptops - no GPU required!
    """
    
    def __init__(self):
        """Initialize Gemini client with API key from config"""
        self.api_key = config.GEMINI_API_KEY
        self.model_name = config.GEMINI_MODEL
        self.max_retries = config.MAX_RETRIES
        
        if self.api_key and self.api_key != "your_gemini_api_key_here":
            try:
                genai.configure(api_key=self.api_key)
                self.model = genai.GenerativeModel(self.model_name)
                logger.info(f"✅ Gemini client initialized with model: {self.model_name}")
            except Exception as e:
                logger.error(f"❌ Failed to initialize Gemini client: {e}")
                self.model = None
        else:
            logger.warning("⚠️ GEMINI_API_KEY not found or invalid! Sentiment analysis will use fallback mode.")
            self.model = None
    
    async def analyze_sentiment(self, text: str) -> Dict[str, Any]:
        """
        Analyze sentiment of customer feedback using Gemini API.
        
        Args:
            text: Customer feedback text to analyze
            
        Returns:
            Dictionary containing sentiment analysis results
        """
        
        if not self.model:
            logger.warning("Gemini model not available, using fallback analysis")
            return self._fallback_analysis(text)
        
        # Create prompt for sentiment analysis
        prompt = self._create_sentiment_prompt(text)
        
        try:
            # Call Gemini API (sync in async wrapper)
            response = await self._call_gemini_api(prompt)
            
            # Parse and validate response
            analysis_result = self._parse_response(response)
            
            logger.info(f"✅ Sentiment analysis completed: {analysis_result.get('sentiment')}")
            return analysis_result
            
        except Exception as e:
            logger.error(f"❌ Gemini API error: {str(e)}")
            # Return fallback analysis on error
            return self._fallback_analysis(text)
    
    async def _call_gemini_api(self, prompt: str) -> str:
        """
        Call Gemini API with retry logic.
        
        Args:
            prompt: The prompt to send to Gemini
            
        Returns:
            API response text
        """
        for attempt in range(self.max_retries):
            try:
                # Generate response (this is sync but we're in async context)
                response = self.model.generate_content(prompt)
                
                # Extract text from response
                if hasattr(response, 'text'):
                    return response.text
                elif hasattr(response, 'parts'):
                    return ' '.join([part.text for part in response.parts])
                else:
                    return str(response)
                    
            except Exception as e:
                logger.warning(f"API attempt {attempt + 1} failed: {str(e)}")
                if attempt == self.max_retries - 1:
                    raise
                import asyncio
                await asyncio.sleep(1)  # Wait before retry
                continue
        
        raise Exception("Max retries exceeded")
    
    def _create_sentiment_prompt(self, text: str) -> str:
        """
        Create a structured prompt for sentiment analysis.
        
        Args:
            text: Customer feedback text
            
        Returns:
            Formatted prompt string
        """
        prompt = f"""You are a customer feedback analysis expert. Analyze the following customer feedback and return ONLY valid JSON (no other text).

Customer Feedback: "{text}"

Return a JSON object with this exact structure:
{{
    "sentiment": "positive" or "negative" or "neutral" or "mixed",
    "sentiment_score": number between 0 and 1 (0=very negative, 0.5=neutral, 1=very positive),
    "confidence": number between 0 and 1 indicating confidence in analysis,
    "key_phrases": ["phrase1", "phrase2", "phrase3"] (list of 2-4 key complaint/praise phrases),
    "complaint_type": "bug" or "feature_request" or "support" or "billing" or "other",
    "is_urgent": true or false (true if mentions: urgent, critical, emergency, ASAP, broken, not working, angry),
    "actionable_insights": ["action1", "action2", "action3"] (specific actions to take)
}}

Rules:
1. ONLY return JSON, no explanation text
2. Be accurate and objective
3. If feedback contains mixed feelings, set sentiment to "mixed"
4. Mark as urgent if customer sounds frustrated or mentions critical issues
5. Provide 2-3 actionable insights that would solve the customer's problem

Return ONLY the JSON object, nothing else."""
        return prompt
    
    def _parse_response(self, response_text: str) -> Dict[str, Any]:
        """
        Parse Gemini API response into structured format.
        
        Args:
            response_text: Raw response from Gemini
            
        Returns:
            Parsed dictionary with analysis results
        """
        try:
            # Clean response text - remove markdown code blocks if present
            cleaned_text = response_text.strip()
            
            # Remove markdown JSON code blocks
            if cleaned_text.startswith("```json"):
                cleaned_text = cleaned_text[7:]
            elif cleaned_text.startswith("```"):
                cleaned_text = cleaned_text[3:]
            
            if cleaned_text.endswith("```"):
                cleaned_text = cleaned_text[:-3]
            
            cleaned_text = cleaned_text.strip()
            
            # Try to extract JSON if there's extra text
            # Find first { and last }
            first_brace = cleaned_text.find('{')
            last_brace = cleaned_text.rfind('}')
            
            if first_brace != -1 and last_brace != -1 and first_brace < last_brace:
                cleaned_text = cleaned_text[first_brace:last_brace + 1]
            
            # Parse JSON
            result = json.loads(cleaned_text)
            
            # Validate and fix required fields
            result = self._validate_result(result)
            
            # Add priority (will be refined by priority_classifier)
            result["priority"] = self._calculate_priority(result)
            
            return result
            
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse Gemini response: {e}")
            logger.debug(f"Raw response: {response_text[:500]}")
            return self._fallback_analysis(response_text[:100])
        except Exception as e:
            logger.error(f"Unexpected error parsing response: {e}")
            return self._fallback_analysis(response_text[:100])
    
    def _validate_result(self, result: Dict[str, Any]) -> Dict[str, Any]:
        """
        Validate and fix the parsed result.
        
        Args:
            result: Parsed JSON result
            
        Returns:
            Validated result with defaults for missing fields
        """
        # Required fields with defaults
        defaults = {
            "sentiment": "neutral",
            "sentiment_score": 0.5,
            "confidence": 0.5,
            "key_phrases": ["Customer provided feedback"],
            "complaint_type": "other",
            "is_urgent": False,
            "actionable_insights": ["Review customer feedback for more details"]
        }
        
        # Fill missing fields
        for field, default_value in defaults.items():
            if field not in result or result[field] is None:
                result[field] = default_value
        
        # Validate sentiment value
        valid_sentiments = ["positive", "negative", "neutral", "mixed"]
        if result["sentiment"] not in valid_sentiments:
            result["sentiment"] = "neutral"
        
        # Ensure scores are within bounds
        try:
            result["sentiment_score"] = max(0.0, min(1.0, float(result["sentiment_score"])))
            result["confidence"] = max(0.0, min(1.0, float(result["confidence"])))
        except (ValueError, TypeError):
            result["sentiment_score"] = 0.5
            result["confidence"] = 0.5
        
        # Ensure key_phrases is a list
        if not isinstance(result["key_phrases"], list):
            if isinstance(result["key_phrases"], str):
                result["key_phrases"] = [result["key_phrases"]]
            else:
                result["key_phrases"] = ["Customer provided feedback"]
        
        # Limit key phrases to 5
        if len(result["key_phrases"]) > 5:
            result["key_phrases"] = result["key_phrases"][:5]
        
        # Ensure actionable_insights is a list
        if not isinstance(result["actionable_insights"], list):
            if isinstance(result["actionable_insights"], str):
                result["actionable_insights"] = [result["actionable_insights"]]
            else:
                result["actionable_insights"] = ["Review feedback manually"]
        
        # Limit actionable insights to 5
        if len(result["actionable_insights"]) > 5:
            result["actionable_insights"] = result["actionable_insights"][:5]
        
        # Validate complaint_type
        valid_types = ["bug", "feature_request", "support", "billing", "other"]
        if result["complaint_type"] not in valid_types:
            result["complaint_type"] = "other"
        
        # Ensure is_urgent is boolean
        result["is_urgent"] = bool(result["is_urgent"])
        
        return result
    
    def _calculate_priority(self, analysis: Dict[str, Any]) -> str:
        """
        Calculate priority based on sentiment and urgency.
        
        Args:
            analysis: Sentiment analysis results
            
        Returns:
            Priority level (P0, P1, P2, P3)
        """
        if analysis.get("is_urgent", False):
            return "P0"
        elif analysis.get("sentiment") == "negative":
            sentiment_score = analysis.get("sentiment_score", 0.5)
            if sentiment_score < 0.3:
                return "P1"
            else:
                return "P2"
        elif analysis.get("complaint_type") in ["bug", "billing"]:
            return "P2"
        else:
            return "P3"
    
    def _get_default_value(self, field: str) -> Any:
        """Get default value for missing fields"""
        defaults = {
            "sentiment": "neutral",
            "sentiment_score": 0.5,
            "confidence": 0.5,
            "key_phrases": ["Customer provided feedback"],
            "complaint_type": "other",
            "is_urgent": False,
            "actionable_insights": ["Review customer feedback"]
        }
        return defaults.get(field, None)
    
    def _fallback_analysis(self, text: str) -> Dict[str, Any]:
        """
        Fallback rule-based sentiment analysis when API is unavailable.
        
        Args:
            text: Customer feedback text
            
        Returns:
            Basic sentiment analysis dictionary
        """
        text_lower = text.lower()
        
        # Simple keyword matching
        positive_words = ["good", "great", "excellent", "amazing", "love", "happy", "satisfied", "best", "awesome", "perfect"]
        negative_words = ["bad", "poor", "terrible", "hate", "angry", "frustrated", "worst", "useless", "broken", "issue", "problem"]
        urgent_words = ["urgent", "asap", "critical", "emergency", "immediately", "broken", "not working", "crash", "down"]
        
        positive_count = sum(1 for word in positive_words if word in text_lower)
        negative_count = sum(1 for word in negative_words if word in text_lower)
        
        # Determine sentiment
        if positive_count > negative_count + 1:
            sentiment = "positive"
            score = min(0.9, 0.6 + (positive_count * 0.05))
        elif negative_count > positive_count + 1:
            sentiment = "negative"
            score = max(0.1, 0.4 - (negative_count * 0.05))
        elif positive_count > 0 and negative_count > 0:
            sentiment = "mixed"
            score = 0.5
        else:
            sentiment = "neutral"
            score = 0.5
        
        score = max(0.0, min(1.0, round(score, 2)))
        
        # Check urgency
        is_urgent = any(word in text_lower for word in urgent_words)
        
        # Determine complaint type
        complaint_type = "other"
        if any(word in text_lower for word in ["bug", "crash", "error", "broken"]):
            complaint_type = "bug"
        elif any(word in text_lower for word in ["billing", "charge", "payment", "price", "cost"]):
            complaint_type = "billing"
        elif any(word in text_lower for word in ["support", "help", "assist", "agent"]):
            complaint_type = "support"
        elif any(word in text_lower for word in ["feature", "add", "suggest", "improve"]):
            complaint_type = "feature_request"
        
        # Extract key phrases (simple)
        words = text_lower.split()
        key_phrases = []
        for word in words:
            if word in positive_words or word in negative_words or word in urgent_words:
                if word not in key_phrases and len(key_phrases) < 3:
                    key_phrases.append(word)
        
        if not key_phrases:
            key_phrases = ["Customer feedback"]
        
        # Generate actionable insights
        actionable_insights = []
        if sentiment == "negative":
            if complaint_type == "bug":
                actionable_insights.append("Investigate and fix reported technical issue")
            elif complaint_type == "billing":
                actionable_insights.append("Review billing process and correct charges")
            elif complaint_type == "support":
                actionable_insights.append("Follow up with customer to resolve support issue")
            else:
                actionable_insights.append("Contact customer to address concerns")
        elif sentiment == "positive":
            actionable_insights.append("Continue maintaining quality standards")
        else:
            actionable_insights.append("Monitor for future feedback patterns")
        
        if is_urgent:
            actionable_insights.insert(0, "IMMEDIATE ACTION REQUIRED")
        
        # Determine priority
        if is_urgent:
            priority = "P0"
        elif sentiment == "negative":
            priority = "P1" if score < 0.3 else "P2"
        else:
            priority = "P3"
        
        return {
            "sentiment": sentiment,
            "sentiment_score": score,
            "confidence": 0.6,  # Lower confidence for fallback
            "priority": priority,
            "priority_reason": f"Rule-based fallback analysis. Detected: {'urgent keywords' if is_urgent else 'standard analysis'}",
            "key_phrases": key_phrases,
            "actionable_insights": actionable_insights,
            "complaint_type": complaint_type,
            "is_urgent": is_urgent
        }