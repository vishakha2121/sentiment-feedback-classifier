import re
import unicodedata
from typing import List, Optional
import logging

logger = logging.getLogger(__name__)

class TextCleaner:
    """
    Utility class for cleaning and preprocessing text data.
    Handles common text cleaning tasks for customer feedback.
    """
    
    # Common abbreviations and their expansions
    ABBREVIATIONS = {
        "u": "you",
        "ur": "your",
        "r": "are",
        "pls": "please",
        "plz": "please",
        "thx": "thanks",
        "ty": "thank you",
        "lol": "laughing out loud",
        "omg": "oh my god",
        "btw": "by the way",
        "idk": "i don't know",
        "idc": "i don't care",
        "imo": "in my opinion",
        "imho": "in my humble opinion",
        "asap": "as soon as possible",
        "tbh": "to be honest",
        "fyi": "for your information",
        "np": "no problem",
        "yw": "you're welcome",
        "ppl": "people",
        "cuz": "because",
        "bc": "because",
        "w/:": "with",
        "w/o": "without"
    }
    
    # Profanity patterns (basic filtering)
    PROFANITY_PATTERNS = [
        r'\bfuck\w*\b',
        r'\bshit\w*\b',
        r'\bdamn\w*\b',
        r'\bhell\b',
        r'\bastard\w*\b',
        r'\bbitch\w*\b',
        r'\bcrap\b'
    ]
    
    @classmethod
    def clean_text(cls, text: str, 
                   lowercase: bool = True,
                   remove_extra_spaces: bool = True,
                   remove_punctuation: bool = False,
                   remove_numbers: bool = False,
                   expand_abbreviations: bool = True,
                   remove_emojis: bool = False,
                   filter_profanity: bool = True) -> str:
        """
        Main cleaning function with multiple options.
        
        Args:
            text: Input text to clean
            lowercase: Convert to lowercase
            remove_extra_spaces: Remove multiple spaces and trim
            remove_punctuation: Remove punctuation characters
            remove_numbers: Remove numeric characters
            expand_abbreviations: Expand common abbreviations
            remove_emojis: Remove emoji characters
            filter_profanity: Mask profanity with ***
            
        Returns:
            Cleaned text
        """
        if not text or not isinstance(text, str):
            return ""
        
        original_text = text
        cleaned_text = text
        
        # Step 1: Remove emojis if requested
        if remove_emojis:
            cleaned_text = cls.remove_emojis(cleaned_text)
        
        # Step 2: Expand abbreviations
        if expand_abbreviations:
            cleaned_text = cls.expand_abbreviations(cleaned_text)
        
        # Step 3: Convert to lowercase
        if lowercase:
            cleaned_text = cleaned_text.lower()
        
        # Step 4: Remove punctuation
        if remove_punctuation:
            cleaned_text = cls.remove_punctuation(cleaned_text)
        
        # Step 5: Remove numbers
        if remove_numbers:
            cleaned_text = cls.remove_numbers(cleaned_text)
        
        # Step 6: Filter profanity
        if filter_profanity:
            cleaned_text = cls.filter_profanity(cleaned_text)
        
        # Step 7: Remove extra spaces
        if remove_extra_spaces:
            cleaned_text = cls.remove_extra_spaces(cleaned_text)
        
        logger.debug(f"Text cleaned: '{original_text[:50]}...' -> '{cleaned_text[:50]}...'")
        return cleaned_text
    
    @classmethod
    def remove_emojis(cls, text: str) -> str:
        """Remove emoji characters from text"""
        # Emoji pattern range
        emoji_pattern = re.compile(
            "["
            "\U0001F600-\U0001F64F"  # Emoticons
            "\U0001F300-\U0001F5FF"  # Symbols & pictographs
            "\U0001F680-\U0001F6FF"  # Transport & map symbols
            "\U0001F1E0-\U0001F1FF"  # Flags
            "\U00002702-\U000027B0"
            "\U000024C2-\U0001F251"
            "]+",
            flags=re.UNICODE
        )
        return emoji_pattern.sub(r'', text)
    
    @classmethod
    def expand_abbreviations(cls, text: str) -> str:
        """Expand common text abbreviations"""
        words = text.split()
        expanded_words = []
        
        for word in words:
            # Check exact match
            lower_word = word.lower()
            if lower_word in cls.ABBREVIATIONS:
                # Preserve original case if possible
                replacement = cls.ABBREVIATIONS[lower_word]
                if word[0].isupper():
                    replacement = replacement.capitalize()
                expanded_words.append(replacement)
            else:
                expanded_words.append(word)
        
        return ' '.join(expanded_words)
    
    @classmethod
    def remove_punctuation(cls, text: str) -> str:
        """Remove punctuation characters from text"""
        # Keep letters, numbers, spaces, and basic punctuation that helps sentiment
        # Remove: !"#$%&'()*+,./:;<=>?@[\]^_`{|}~
        punctuation_pattern = r'[^\w\s]'
        return re.sub(punctuation_pattern, ' ', text)
    
    @classmethod
    def remove_numbers(cls, text: str) -> str:
        """Remove numeric characters from text"""
        return re.sub(r'\d+', '', text)
    
    @classmethod
    def filter_profanity(cls, text: str, mask_char: str = '*') -> str:
        """Mask profanity words with asterisks"""
        filtered_text = text
        
        for pattern in cls.PROFANITY_PATTERNS:
            matches = re.finditer(pattern, filtered_text, re.IGNORECASE)
            for match in matches:
                bad_word = match.group()
                masked = mask_char * len(bad_word)
                filtered_text = filtered_text.replace(bad_word, masked)
        
        return filtered_text
    
    @classmethod
    def remove_extra_spaces(cls, text: str) -> str:
        """Remove multiple spaces, tabs, newlines and trim"""
        # Replace multiple spaces with single space
        text = re.sub(r'\s+', ' ', text)
        # Strip leading/trailing spaces
        return text.strip()
    
    @classmethod
    def normalize_unicode(cls, text: str) -> str:
        """Normalize unicode characters to ASCII"""
        return unicodedata.normalize('NFKD', text).encode('ASCII', 'ignore').decode('utf-8')
    
    @classmethod
    def extract_key_phrases(cls, text: str, max_phrases: int = 5) -> List[str]:
        """
        Extract potential key phrases from text using simple heuristics.
        
        Args:
            text: Cleaned text
            max_phrases: Maximum number of phrases to extract
            
        Returns:
            List of key phrases
        """
        # Remove common stop words
        stop_words = {'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', 'your', 'yours',
                     'he', 'him', 'his', 'himself', 'she', 'her', 'hers', 'herself', 'it', 'its', 'itself',
                     'they', 'them', 'their', 'theirs', 'themselves', 'a', 'an', 'and', 'or', 'but', 'if',
                     'because', 'as', 'until', 'while', 'of', 'at', 'by', 'for', 'with', 'without', 'after',
                     'to', 'from', 'in', 'out', 'on', 'off', 'so', 'no', 'not', 'is', 'are', 'was', 'were',
                     'be', 'been', 'being', 'have', 'has', 'had', 'having', 'do', 'does', 'did', 'doing'}
        
        words = text.split()
        
        # Score words based on length and position (simple heuristic)
        word_scores = {}
        for i, word in enumerate(words):
            if word.lower() in stop_words or len(word) < 3:
                continue
            
            # Base score on word length
            score = len(word)
            
            # Boost score for words near beginning
            score += (len(words) - i) / len(words) * 2
            
            # Boost for capitalized words (potential proper nouns)
            if word[0].isupper():
                score += 3
            
            word_scores[word] = word_scores.get(word, 0) + score
        
        # Sort by score and return top phrases
        sorted_words = sorted(word_scores.items(), key=lambda x: x[1], reverse=True)
        phrases = [word for word, score in sorted_words[:max_phrases]]
        
        return phrases if phrases else ["Unable to extract phrases"]
    
    @classmethod
    def is_valid_feedback(cls, text: str, min_length: int = 3, max_length: int = 5000) -> bool:
        """
        Check if feedback text meets basic quality criteria.
        
        Args:
            text: Feedback text to validate
            min_length: Minimum allowed length
            max_length: Maximum allowed length
            
        Returns:
            True if valid, False otherwise
        """
        if not text or not isinstance(text, str):
            return False
        
        cleaned = cls.clean_text(text, lowercase=False, remove_extra_spaces=True)
        
        if len(cleaned) < min_length:
            return False
        
        if len(cleaned) > max_length:
            return False
        
        # Check if text is mostly gibberish (less than 30% alphabetic)
        alpha_count = sum(1 for c in cleaned if c.isalpha())
        if alpha_count / len(cleaned) < 0.3 and len(cleaned) > 10:
            return False
        
        return True