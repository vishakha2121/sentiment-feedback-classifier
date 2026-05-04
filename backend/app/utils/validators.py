import re
from typing import Optional, List, Tuple
from email_validator import validate_email, EmailNotValidError
import logging

logger = logging.getLogger(__name__)

class Validators:
    """
    Comprehensive validation utilities for all data types.
    Handles input validation, sanitization, and error messages.
    """
    
    # Validation constants
    MAX_TEXT_LENGTH = 5000
    MIN_TEXT_LENGTH = 3
    MAX_NAME_LENGTH = 100
    MAX_EMAIL_LENGTH = 200
    
    # Regex patterns
    EMAIL_REGEX = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    PHONE_REGEX = r'^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,5}[-\s\.]?[0-9]{1,5}$'
    URL_REGEX = r'^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$'
    
    # Valid sentiment types
    VALID_SENTIMENTS = ["positive", "negative", "neutral", "mixed", "pending"]
    
    # Valid priority levels
    VALID_PRIORITIES = ["P0", "P1", "P2", "P3"]
    
    # Valid categories
    VALID_CATEGORIES = ["product", "service", "billing", "support", "feature_request", "bug", "other"]
    
    @classmethod
    def validate_feedback_text(cls, text: str) -> Tuple[bool, Optional[str]]:
        """
        Validate customer feedback text.
        
        Returns:
            Tuple of (is_valid, error_message)
        """
        if not text:
            return False, "Feedback text is required"
        
        if not isinstance(text, str):
            return False, "Feedback text must be a string"
        
        text = text.strip()
        
        if len(text) < cls.MIN_TEXT_LENGTH:
            return False, f"Feedback text must be at least {cls.MIN_TEXT_LENGTH} characters"
        
        if len(text) > cls.MAX_TEXT_LENGTH:
            return False, f"Feedback text cannot exceed {cls.MAX_TEXT_LENGTH} characters"
        
        # Check for spammy content (all caps, repetitive)
        if text.isupper() and len(text) > 100:
            return False, "Feedback text should not be in all caps"
        
        # Check for repetitive characters
        if re.search(r'(.)\1{10,}', text):
            return False, "Feedback contains too many repetitive characters"
        
        return True, None
    
    @classmethod
    def validate_email(cls, email: Optional[str]) -> Tuple[bool, Optional[str]]:
        """
        Validate email address using email-validator library.
        
        Returns:
            Tuple of (is_valid, error_message)
        """
        if not email:
            return True, None  # Email is optional
        
        if not isinstance(email, str):
            return False, "Email must be a string"
        
        email = email.strip()
        
        if len(email) > cls.MAX_EMAIL_LENGTH:
            return False, f"Email cannot exceed {cls.MAX_EMAIL_LENGTH} characters"
        
        try:
            # Validate with proper email library
            validated = validate_email(email)
            return True, None
        except EmailNotValidError as e:
            return False, str(e)
    
    @classmethod
    def validate_name(cls, name: Optional[str]) -> Tuple[bool, Optional[str]]:
        """
        Validate customer name.
        
        Returns:
            Tuple of (is_valid, error_message)
        """
        if not name:
            return True, None  # Name is optional
        
        if not isinstance(name, str):
            return False, "Name must be a string"
        
        name = name.strip()
        
        if len(name) > cls.MAX_NAME_LENGTH:
            return False, f"Name cannot exceed {cls.MAX_NAME_LENGTH} characters"
        
        # Check for valid characters (letters, spaces, hyphens, apostrophes)
        if not re.match(r'^[a-zA-Z\s\-\'\.]+$', name):
            return False, "Name contains invalid characters. Use only letters, spaces, hyphens, apostrophes, and periods"
        
        return True, None
    
    @classmethod
    def validate_category(cls, category: Optional[str]) -> Tuple[bool, Optional[str]]:
        """
        Validate feedback category.
        
        Returns:
            Tuple of (is_valid, error_message)
        """
        if not category:
            return True, None  # Category is optional
        
        if category not in cls.VALID_CATEGORIES:
            return False, f"Invalid category. Must be one of: {', '.join(cls.VALID_CATEGORIES)}"
        
        return True, None
    
    @classmethod
    def validate_sentiment(cls, sentiment: str) -> Tuple[bool, Optional[str]]:
        """
        Validate sentiment value.
        
        Returns:
            Tuple of (is_valid, error_message)
        """
        if not sentiment:
            return False, "Sentiment is required"
        
        if sentiment not in cls.VALID_SENTIMENTS:
            return False, f"Invalid sentiment. Must be one of: {', '.join(cls.VALID_SENTIMENTS)}"
        
        return True, None
    
    @classmethod
    def validate_priority(cls, priority: str) -> Tuple[bool, Optional[str]]:
        """
        Validate priority level.
        
        Returns:
            Tuple of (is_valid, error_message)
        """
        if not priority:
            return False, "Priority is required"
        
        if priority not in cls.VALID_PRIORITIES:
            return False, f"Invalid priority. Must be one of: {', '.join(cls.VALID_PRIORITIES)}"
        
        return True, None
    
    @classmethod
    def validate_phone(cls, phone: Optional[str]) -> Tuple[bool, Optional[str]]:
        """
        Validate phone number.
        
        Returns:
            Tuple of (is_valid, error_message)
        """
        if not phone:
            return True, None  # Phone is optional
        
        if not isinstance(phone, str):
            return False, "Phone number must be a string"
        
        phone = phone.strip()
        
        if re.match(cls.PHONE_REGEX, phone):
            return True, None
        else:
            return False, "Invalid phone number format"
    
    @classmethod
    def validate_url(cls, url: Optional[str]) -> Tuple[bool, Optional[str]]:
        """
        Validate URL.
        
        Returns:
            Tuple of (is_valid, error_message)
        """
        if not url:
            return True, None  # URL is optional
        
        if re.match(cls.URL_REGEX, url, re.IGNORECASE):
            return True, None
        else:
            return False, "Invalid URL format"
    
    @classmethod
    def validate_pagination(cls, page: int, page_size: int) -> Tuple[bool, Optional[str]]:
        """
        Validate pagination parameters.
        
        Returns:
            Tuple of (is_valid, error_message)
        """
        if page < 1:
            return False, "Page must be at least 1"
        
        if page_size < 1:
            return False, "Page size must be at least 1"
        
        if page_size > 100:
            return False, "Page size cannot exceed 100"
        
        return True, None
    
    @classmethod
    def validate_date_range(cls, start_date: Optional[str], end_date: Optional[str]) -> Tuple[bool, Optional[str]]:
        """
        Validate date range for reports.
        
        Returns:
            Tuple of (is_valid, error_message)
        """
        from datetime import datetime
        
        if start_date and end_date:
            try:
                start = datetime.fromisoformat(start_date.replace('Z', '+00:00'))
                end = datetime.fromisoformat(end_date.replace('Z', '+00:00'))
                
                if start > end:
                    return False, "Start date must be before end date"
            except ValueError:
                return False, "Invalid date format. Use ISO format (YYYY-MM-DDTHH:MM:SS)"
        
        return True, None
    
    @classmethod
    def sanitize_input(cls, text: str, max_length: int = 5000) -> str:
        """
        Sanitize user input to prevent XSS and other issues.
        
        Args:
            text: Input text to sanitize
            max_length: Maximum allowed length
            
        Returns:
            Sanitized text
        """
        if not text:
            return ""
        
        # Remove HTML tags
        text = re.sub(r'<[^>]*>', '', text)
        
        # Remove script tags and javascript
        text = re.sub(r'(?i)javascript:', '', text)
        text = re.sub(r'(?i)onclick=', '', text)
        text = re.sub(r'(?i)onerror=', '', text)
        
        # Trim whitespace
        text = text.strip()
        
        # Limit length
        if len(text) > max_length:
            text = text[:max_length]
        
        return text
    
    @classmethod
    def validate_feedback_batch(cls, feedbacks: List[dict]) -> List[dict]:
        """
        Validate multiple feedback entries.
        
        Returns:
            List of validation errors for each feedback
        """
        errors = []
        
        for i, feedback in enumerate(feedbacks):
            feedback_errors = {}
            
            # Validate text
            is_valid, error = cls.validate_feedback_text(feedback.get("feedback_text", ""))
            if not is_valid:
                feedback_errors["feedback_text"] = error
            
            # Validate email if present
            if "customer_email" in feedback:
                is_valid, error = cls.validate_email(feedback["customer_email"])
                if not is_valid:
                    feedback_errors["customer_email"] = error
            
            # Validate name if present
            if "customer_name" in feedback:
                is_valid, error = cls.validate_name(feedback["customer_name"])
                if not is_valid:
                    feedback_errors["customer_name"] = error
            
            # Validate category if present
            if "category" in feedback:
                is_valid, error = cls.validate_category(feedback["category"])
                if not is_valid:
                    feedback_errors["category"] = error
            
            if feedback_errors:
                errors.append({
                    "index": i,
                    "errors": feedback_errors
                })
        
        return errors