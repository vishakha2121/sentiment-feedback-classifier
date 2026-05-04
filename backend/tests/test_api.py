

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
import sys
import os
import json

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.main import app
from app.database import Base, get_db
from app.models import Feedback, Report
from app.config import TestConfig

# Create test database
TEST_DATABASE_URL = "sqlite:///./data/test.db"
engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Override database dependency
def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

# Test client
client = TestClient(app)

class TestAPIEndpoints:
    """Test all API endpoints"""
    
    def setup_method(self):
        """Setup before each test"""
        # Create tables
        Base.metadata.create_all(bind=engine)
    
    def teardown_method(self):
        """Cleanup after each test"""
        # Drop tables
        Base.metadata.drop_all(bind=engine)
    
    def test_root_endpoint(self):
        """Test root endpoint"""
        response = client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert data["success"] == True
        assert "Welcome" in data["message"]
    
    def test_health_check(self):
        """Test health check endpoint"""
        response = client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["success"] == True
        assert data["status"] == "healthy"
    
    def test_create_feedback(self):
        """Test creating new feedback"""
        feedback_data = {
            "customer_name": "Test User",
            "customer_email": "test@example.com",
            "feedback_text": "This is a test feedback for API testing",
            "category": "product"
        }
        
        response = client.post("/api/feedback/", json=feedback_data)
        assert response.status_code == 201
        data = response.json()
        assert data["success"] == True
        assert "data" in data
        assert data["data"]["feedback_text"] == feedback_data["feedback_text"]
    
    def test_create_feedback_invalid(self):
        """Test creating feedback with invalid data"""
        feedback_data = {
            "feedback_text": ""  # Empty text
        }
        
        response = client.post("/api/feedback/", json=feedback_data)
        assert response.status_code == 422  # Validation error
    
    def test_get_all_feedback(self):
        """Test getting all feedback"""
        # Create some test data first
        self._create_test_feedback()
        
        response = client.get("/api/feedback/")
        assert response.status_code == 200
        data = response.json()
        assert "items" in data
        assert "total" in data
    
    def test_get_feedback_by_id(self):
        """Test getting single feedback by ID"""
        # Create test feedback
        create_response = self._create_test_feedback()
        feedback_id = create_response.json()["data"]["id"]
        
        # Get by ID
        response = client.get(f"/api/feedback/{feedback_id}")
        assert response.status_code == 200
        data = response.json()
        assert data["success"] == True
        assert data["data"]["id"] == feedback_id
    
    def test_get_feedback_not_found(self):
        """Test getting non-existent feedback"""
        response = client.get("/api/feedback/99999")
        assert response.status_code == 404
    
    def test_update_feedback(self):
        """Test updating feedback"""
        # Create test feedback
        create_response = self._create_test_feedback()
        feedback_id = create_response.json()["data"]["id"]
        
        # Update
        update_data = {
            "customer_name": "Updated Name",
            "category": "service"
        }
        
        response = client.put(f"/api/feedback/{feedback_id}", json=update_data)
        assert response.status_code == 200
        data = response.json()
        assert data["data"]["customer_name"] == "Updated Name"
    
    def test_delete_feedback(self):
        """Test deleting feedback"""
        # Create test feedback
        create_response = self._create_test_feedback()
        feedback_id = create_response.json()["data"]["id"]
        
        # Delete
        response = client.delete(f"/api/feedback/{feedback_id}")
        assert response.status_code == 200
        
        # Verify deleted
        get_response = client.get(f"/api/feedback/{feedback_id}")
        assert get_response.status_code == 404
    
    def test_get_urgent_feedback(self):
        """Test getting urgent feedback"""
        # Create urgent feedback
        urgent_data = {
            "customer_name": "Urgent User",
            "feedback_text": "URGENT: Critical issue ASAP! Please fix immediately!"
        }
        client.post("/api/feedback/", json=urgent_data)
        
        response = client.get("/api/feedback/urgent/all")
        assert response.status_code == 200
        data = response.json()
        assert data["success"] == True
    
    def test_filter_feedback_by_sentiment(self):
        """Test filtering feedback by sentiment"""
        response = client.get("/api/feedback/?sentiment=positive")
        assert response.status_code == 200
    
    def test_filter_feedback_by_priority(self):
        """Test filtering feedback by priority"""
        response = client.get("/api/feedback/?priority=P0")
        assert response.status_code == 200
    
    def test_pagination(self):
        """Test pagination parameters"""
        # Create multiple feedback entries
        for i in range(15):
            client.post("/api/feedback/", json={
                "feedback_text": f"Test feedback {i}"
            })
        
        # Test first page
        response = client.get("/api/feedback/?page=1&page_size=10")
        assert response.status_code == 200
        data = response.json()
        assert len(data["items"]) <= 10
        assert data["page"] == 1
        
        # Test second page
        response = client.get("/api/feedback/?page=2&page_size=10")
        assert response.status_code == 200
        data = response.json()
        assert data["page"] == 2
    
    def test_dashboard_stats(self):
        """Test dashboard statistics endpoint"""
        # Create some test data
        self._create_test_feedback()
        
        response = client.get("/api/analytics/dashboard?days=30")
        assert response.status_code == 200
        data = response.json()
        assert data["success"] == True
        assert "data" in data
        assert "total_feedbacks" in data["data"]
    
    def test_sentiment_trend(self):
        """Test sentiment trend endpoint"""
        response = client.get("/api/analytics/sentiment/trend?days=30&interval=day")
        assert response.status_code == 200
        data = response.json()
        assert data["success"] == True
    
    def test_priority_distribution(self):
        """Test priority distribution endpoint"""
        response = client.get("/api/analytics/priority/distribution")
        assert response.status_code == 200
    
    def test_top_issues(self):
        """Test top issues endpoint"""
        response = client.get("/api/analytics/insights/top-issues?limit=5")
        assert response.status_code == 200
    
    def test_weekly_summary(self):
        """Test weekly summary endpoint"""
        response = client.get("/api/analytics/summary/weekly?weeks=4")
        assert response.status_code == 200
    
    def test_generate_report(self):
        """Test report generation"""
        # Create test data first
        self._create_test_feedback()
        
        report_request = {
            "report_type": "sentiment_summary",
            "include_actionable_insights": True
        }
        
        response = client.post("/api/reports/generate", json=report_request)
        assert response.status_code == 201
        data = response.json()
        assert data["success"] == True
        assert "data" in data
    
    def test_get_all_reports(self):
        """Test getting all reports"""
        response = client.get("/api/reports/")
        assert response.status_code == 200
    
    def test_get_report_by_id(self):
        """Test getting specific report"""
        # Generate a report first
        self._create_test_feedback()
        report_request = {"report_type": "sentiment_summary"}
        create_response = client.post("/api/reports/generate", json=report_request)
        report_id = create_response.json()["data"]["id"]
        
        # Get by ID
        response = client.get(f"/api/reports/{report_id}")
        assert response.status_code == 200
    
    def test_delete_report(self):
        """Test deleting report"""
        # Generate a report first
        self._create_test_feedback()
        report_request = {"report_type": "sentiment_summary"}
        create_response = client.post("/api/reports/generate", json=report_request)
        report_id = create_response.json()["data"]["id"]
        
        # Delete
        response = client.delete(f"/api/reports/{report_id}")
        assert response.status_code == 200
    
    def test_compare_reports(self):
        """Test comparing two reports"""
        # Generate two reports
        self._create_test_feedback()
        
        report1 = client.post("/api/reports/generate", json={"report_type": "sentiment_summary"})
        report2 = client.post("/api/reports/generate", json={"report_type": "priority_report"})
        
        report1_id = report1.json()["data"]["id"]
        report2_id = report2.json()["data"]["id"]
        
        response = client.post(f"/api/reports/compare?report_id_1={report1_id}&report_id_2={report2_id}")
        assert response.status_code == 200
    
    def test_auto_generate_report(self):
        """Test auto-generate report endpoint"""
        self._create_test_feedback()
        
        response = client.post("/api/reports/generate/auto")
        assert response.status_code in [200, 201]  # May return 201 for created or 200 for found
    
    def test_cors_headers(self):
        """Test CORS headers are present"""
        response = client.options("/")
        assert "access-control-allow-origin" in response.headers
    
    def _create_test_feedback(self):
        """Helper method to create test feedback"""
        return client.post("/api/feedback/", json={
            "customer_name": "Test User",
            "customer_email": "test@example.com",
            "feedback_text": "This is a test feedback for API testing. The product works great!",
            "category": "product"
        })

class TestAuthenticationAndSecurity:
    """Test security features"""
    
    def test_sql_injection_prevention(self):
        """Test SQL injection attempts are handled"""
        malicious_input = "'; DROP TABLE feedbacks; --"
        
        response = client.post("/api/feedback/", json={
            "feedback_text": malicious_input
        })
        
        # Should not crash or execute SQL
        assert response.status_code != 500
        
        # Verify table still exists
        health_response = client.get("/health")
        assert health_response.status_code == 200
    
    def test_xss_prevention(self):
        """Test XSS attempts are sanitized"""
        xss_input = "<script>alert('xss')</script>Hello"
        
        response = client.post("/api/feedback/", json={
            "feedback_text": xss_input
        })
        
        assert response.status_code == 201
        data = response.json()
        # Should be sanitized or handled safely
        assert "<script>" not in data["data"]["feedback_text"]

# Run tests
if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])