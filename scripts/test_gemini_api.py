#!/usr/bin/env python3
"""
Test Gemini API Connection
Tests if the Gemini API key is working correctly
Usage: python scripts/test_gemini_api.py
"""

import os
import sys
import json
import asyncio

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv
from app.services.gemini_client import GeminiClient
from app.config import config

# Load environment variables
load_dotenv()

def test_api_key():
    """Test if API key is configured"""
    print("=" * 60)
    print("🔑 Testing Gemini API Configuration")
    print("=" * 60)
    
    api_key = config.GEMINI_API_KEY
    
    if not api_key or api_key == "your_gemini_api_key_here":
        print("\n❌ GEMINI_API_KEY not found or invalid in .env file")
        print("\n💡 To fix:")
        print("   1. Get a free API key from: https://makersuite.google.com/app/apikey")
        print("   2. Add it to your .env file: GEMINI_API_KEY=your_key_here")
        return False
    
    print(f"\n✅ API Key found: {api_key[:10]}...{api_key[-4:]}")
    return True

async def test_sentiment_analysis():
    """Test sentiment analysis with sample feedback"""
    print("\n" + "=" * 60)
    print("🧠 Testing Sentiment Analysis")
    print("=" * 60)
    
    client = GeminiClient()
    
    test_cases = [
        {
            "text": "This product is absolutely amazing! I love it so much. Best purchase ever!",
            "expected": "positive"
        },
        {
            "text": "This is terrible. The app keeps crashing and customer support is useless.",
            "expected": "negative"
        },
        {
            "text": "The product works as expected. Nothing special, nothing bad.",
            "expected": "neutral"
        },
        {
            "text": "URGENT: Critical bug found! System down immediately. Need fix ASAP!",
            "expected": "negative/urgent"
        },
        {
            "text": "Good product but terrible customer service. Mixed feelings.",
            "expected": "mixed"
        }
    ]
    
    print("\n📝 Running test cases...\n")
    
    results = []
    for i, test in enumerate(test_cases, 1):
        print(f"Test {i}: \"{test['text'][:50]}...\"")
        print(f"  Expected: {test['expected']}")
        
        try:
            result = await client.analyze_sentiment(test['text'])
            
            print(f"  ✅ Sentiment: {result.get('sentiment', 'N/A')}")
            print(f"     Score: {result.get('sentiment_score', 0):.2f}")
            print(f"     Priority: {result.get('priority', 'N/A')}")
            print(f"     Urgent: {result.get('is_urgent', False)}")
            print(f"     Confidence: {result.get('confidence', 0):.2f}")
            
            if result.get('key_phrases'):
                phrases = result['key_phrases']
                if isinstance(phrases, list):
                    print(f"     Key phrases: {', '.join(phrases[:3])}")
                else:
                    print(f"     Key phrases: {phrases}")
            
            results.append({
                "text": test['text'],
                "sentiment": result.get('sentiment'),
                "score": result.get('sentiment_score'),
                "priority": result.get('priority'),
                "success": True
            })
            
        except Exception as e:
            print(f"  ❌ Error: {e}")
            results.append({
                "text": test['text'],
                "error": str(e),
                "success": False
            })
        
        print()
    
    return results

async def test_fallback_mode():
    """Test fallback mode (no API key)"""
    print("\n" + "=" * 60)
    print("🔄 Testing Fallback Mode")
    print("=" * 60)
    
    # Temporarily remove API key
    original_key = config.GEMINI_API_KEY
    config.GEMINI_API_KEY = None
    
    client = GeminiClient()
    
    test_text = "This is a test for fallback mode"
    
    print(f"\n📝 Test text: \"{test_text}\"")
    
    try:
        result = await client.analyze_sentiment(test_text)
        
        print(f"\n  ✅ Fallback mode working!")
        print(f"     Sentiment: {result.get('sentiment', 'N/A')}")
        print(f"     Score: {result.get('sentiment_score', 0):.2f}")
        print(f"     Priority: {result.get('priority', 'N/A')}")
        if result.get('priority_reason'):
            print(f"     Note: {result.get('priority_reason', 'N/A')[:100]}")
        
        config.GEMINI_API_KEY = original_key
        return True
        
    except Exception as e:
        print(f"\n  ❌ Fallback mode error: {e}")
        config.GEMINI_API_KEY = original_key
        return False

async def test_batch_processing():
    """Test batch processing of multiple feedbacks"""
    print("\n" + "=" * 60)
    print("📦 Testing Batch Processing")
    print("=" * 60)
    
    client = GeminiClient()
    
    feedbacks = [
        "Great product! Very happy with my purchase.",
        "Shipping was slow, took 2 weeks to arrive.",
        "Customer service resolved my issue quickly.",
        "The app crashes when I try to upload photos.",
        "Good value for money, but could use more features."
    ]
    
    print(f"\n📝 Processing {len(feedbacks)} feedbacks...\n")
    
    start_time = asyncio.get_event_loop().time()
    
    for i, feedback in enumerate(feedbacks, 1):
        print(f"{i}. \"{feedback[:50]}...\"")
        try:
            result = await client.analyze_sentiment(feedback)
            sentiment = result.get('sentiment', 'N/A')
            priority = result.get('priority', 'N/A')
            print(f"   → {sentiment.upper()} (Priority: {priority})")
        except Exception as e:
            print(f"   → ERROR: {e}")
        print()
    
    end_time = asyncio.get_event_loop().time()
    
    print(f"⏱️ Total time: {end_time - start_time:.2f} seconds")
    if len(feedbacks) > 0:
        print(f"📊 Average per feedback: {(end_time - start_time) / len(feedbacks):.2f} seconds")

def test_response_parsing():
    """Test JSON response parsing"""
    print("\n" + "=" * 60)
    print("🔧 Testing Response Parsing")
    print("=" * 60)
    
    client = GeminiClient()
    
    test_responses = [
        # Valid JSON
        ('valid_json', '{"sentiment": "positive", "sentiment_score": 0.85, "confidence": 0.9, "key_phrases": ["great"], "complaint_type": "other", "is_urgent": false, "actionable_insights": ["Keep up good work"]}'),
        
        # JSON with markdown
        ('markdown_json', '```json\n{"sentiment": "negative", "sentiment_score": 0.25, "confidence": 0.85, "key_phrases": ["broken"], "complaint_type": "bug", "is_urgent": true, "actionable_insights": ["Fix bug"]}\n```'),
        
        # JSON with extra text
        ('extra_text', 'Here is your analysis: {"sentiment": "neutral", "sentiment_score": 0.5, "confidence": 0.8, "key_phrases": ["okay"], "complaint_type": "other", "is_urgent": false, "actionable_insights": ["Monitor"]} Thanks!'),
        
        # Incomplete JSON (should use defaults)
        ('incomplete', '{"sentiment": "positive"}'),
        
        # Malformed JSON
        ('malformed', 'This is not JSON at all'),
    ]
    
    print("\n📝 Testing response parsing...\n")
    
    for name, response in test_responses:
        print(f"Test: {name}")
        print(f"  Input: {response[:60]}...")
        
        try:
            result = client._parse_response(response)
            print(f"  ✅ Parsed: sentiment={result.get('sentiment')}, score={result.get('sentiment_score')}")
            required_fields = ['sentiment', 'confidence', 'key_phrases', 'actionable_insights', 'complaint_type', 'is_urgent']
            has_all = all(k in result for k in required_fields)
            print(f"     Has all required fields: {has_all}")
        except Exception as e:
            print(f"  ❌ Parse error: {e}")
        print()

def test_single_feedback_performance():
    """Test performance of single feedback analysis"""
    print("\n" + "=" * 60)
    print("⚡ Testing Performance")
    print("=" * 60)
    
    async def run_test():
        client = GeminiClient()
        test_text = "This is a performance test for the sentiment analysis API."
        
        print(f"\n📝 Test text: \"{test_text[:50]}...\"")
        
        # Run multiple times to get average
        iterations = 3
        times = []
        
        for i in range(iterations):
            start = asyncio.get_event_loop().time()
            await client.analyze_sentiment(test_text)
            end = asyncio.get_event_loop().time()
            elapsed = end - start
            times.append(elapsed)
            print(f"  Run {i+1}: {elapsed:.2f} seconds")
        
        avg_time = sum(times) / len(times)
        print(f"\n  Average time: {avg_time:.2f} seconds")
        
        return avg_time
    
    avg_time = asyncio.run(run_test())
    return avg_time

def show_recommendations(success_rate=100):
    """Show recommendations based on test results"""
    print("\n" + "=" * 60)
    print("💡 Recommendations")
    print("=" * 60)
    
    if success_rate == 100:
        print("""
    ✅ Gemini API is working correctly!
    
    📋 Next Steps:
    1. Start the backend server: python run.py
    2. Open the API docs: http://localhost:8000/docs
    3. Test the sentiment endpoint with different feedback
    4. Integrate with frontend for real-time analysis
    
    🚀 Performance Tips:
    - Use batch processing for multiple feedbacks
    - Cache results when possible
    - Implement rate limiting for production
    
    🔧 Troubleshooting:
    - Slow responses? Check your internet connection
    - API errors? Verify your API key and quota
    - Fallback mode? Add valid GEMINI_API_KEY to .env
    """)
    elif success_rate > 50:
        print("""
    ⚠️ Some tests passed but others failed.
    
    🔧 Troubleshooting Steps:
    1. Check your internet connection
    2. Verify your Gemini API quota hasn't been exceeded
    3. Ensure your API key has the correct permissions
    4. Try regenerating your API key
    5. Check the Google Cloud Console for any errors
    """)
    else:
        print("""
    ❌ Gemini API tests failed.
    
    🔧 Troubleshooting Steps:
    1. Make sure you have a valid GEMINI_API_KEY in your .env file
    2. Get a free API key from: https://makersuite.google.com/app/apikey
    3. Check that the API key is properly formatted
    4. Verify your internet connection
    5. Try running: pip install --upgrade google-generativeai
    
    📝 Example .env file:
    GEMINI_API_KEY=AIzaSy...your_key_here...
    DEBUG=True
    """)

async def main():
    """Main function"""
    print("\n" + "=" * 60)
    print("🚀 Testing Gemini API Integration")
    print("=" * 60)
    
    # Test API key
    has_api_key = test_api_key()
    
    if not has_api_key:
        print("\n⚠️ No valid API key found. Running fallback mode test only...")
        await test_fallback_mode()
        show_recommendations(0)
        return
    
    # Run sentiment analysis tests
    results = await test_sentiment_analysis()
    
    # Test fallback mode
    await test_fallback_mode()
    
    # Test batch processing
    await test_batch_processing()
    
    # Test response parsing
    test_response_parsing()
    
    # Test performance
    await test_single_feedback_performance()
    
    # Calculate success rate
    if results:
        successful = sum(1 for r in results if r.get('success', False))
        total = len(results)
        success_rate = (successful / total) * 100 if total > 0 else 0
    else:
        successful = 0
        total = 0
        success_rate = 0
    
    print("\n" + "=" * 60)
    print("📊 Test Summary")
    print("=" * 60)
    print(f"\n  Tests passed: {successful}/{total}")
    print(f"  Success rate: {success_rate:.1f}%")
    
    if successful == total and total > 0:
        print("\n🎉 All tests passed! Your Gemini API is working perfectly.")
    elif successful > 0:
        print("\n⚠️ Some tests failed. Check your API key and internet connection.")
    else:
        print("\n❌ All tests failed. Please check your configuration.")
    
    show_recommendations(success_rate)

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\n\n⚠️ Test interrupted by user")
        sys.exit(0)
    except Exception as e:
        print(f"\n❌ Unexpected error: {e}")
        sys.exit(1)