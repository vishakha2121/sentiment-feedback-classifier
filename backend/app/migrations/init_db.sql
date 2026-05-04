-- =============================================
-- Initial Database Migration Script
-- Sentiment Feedback Classifier
-- =============================================
-- This script creates all necessary tables,
-- indexes, and initial data for the application
-- =============================================

-- =============================================
-- 1. FEEDBACK TABLE
-- Stores all customer feedback with sentiment analysis
-- =============================================

CREATE TABLE IF NOT EXISTS feedbacks (
    -- Primary Key
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    
    -- Customer Information
    customer_name VARCHAR(100),
    customer_email VARCHAR(200),
    
    -- Feedback Content
    feedback_text TEXT NOT NULL,
    category VARCHAR(50),
    
    -- Sentiment Analysis Results
    sentiment VARCHAR(20) NOT NULL DEFAULT 'pending',
    sentiment_score FLOAT,
    confidence FLOAT,
    
    -- Priority Classification
    priority VARCHAR(5) DEFAULT 'P3',
    priority_reason VARCHAR(500),
    
    -- Key Insights (stored as JSON strings)
    key_phrases TEXT,
    actionable_insights TEXT,
    
    -- Metadata
    complaint_type VARCHAR(100),
    is_urgent BOOLEAN DEFAULT 0,
    
    -- Processing Status
    is_processed BOOLEAN DEFAULT 0,
    processing_time_ms INTEGER,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- 2. REPORTS TABLE
-- Stores generated reports
-- =============================================

CREATE TABLE IF NOT EXISTS reports (
    -- Primary Key
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    
    -- Report Information
    title VARCHAR(200) NOT NULL,
    description TEXT,
    report_data TEXT NOT NULL,  -- JSON string
    report_type VARCHAR(50) DEFAULT 'sentiment_summary',
    
    -- Date Range for Report
    date_range_start TIMESTAMP,
    date_range_end TIMESTAMP,
    
    -- Metrics Snapshot
    total_feedbacks INTEGER DEFAULT 0,
    positive_count INTEGER DEFAULT 0,
    negative_count INTEGER DEFAULT 0,
    neutral_count INTEGER DEFAULT 0,
    mixed_count INTEGER DEFAULT 0,
    
    -- Timestamp
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- 3. USERS TABLE (for future authentication)
-- =============================================

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(200) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT 1,
    is_admin BOOLEAN DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

-- =============================================
-- INDEXES for PERFORMANCE
-- =============================================

-- Feedback table indexes
CREATE INDEX IF NOT EXISTS idx_feedbacks_sentiment ON feedbacks(sentiment);
CREATE INDEX IF NOT EXISTS idx_feedbacks_priority ON feedbacks(priority);
CREATE INDEX IF NOT EXISTS idx_feedbacks_created_at ON feedbacks(created_at);
CREATE INDEX IF NOT EXISTS idx_feedbacks_urgent ON feedbacks(is_urgent);
CREATE INDEX IF NOT EXISTS idx_feedbacks_processed ON feedbacks(is_processed);
CREATE INDEX IF NOT EXISTS idx_feedbacks_category ON feedbacks(category);
CREATE INDEX IF NOT EXISTS idx_feedbacks_complaint_type ON feedbacks(complaint_type);

-- Composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_feedbacks_sentiment_priority ON feedbacks(sentiment, priority);
CREATE INDEX IF NOT EXISTS idx_feedbacks_created_sentiment ON feedbacks(created_at, sentiment);

-- Reports table indexes
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at);
CREATE INDEX IF NOT EXISTS idx_reports_type ON reports(report_type);

-- Users table indexes
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- =============================================
-- TRIGGERS for DATA INTEGRITY
-- =============================================

-- Update updated_at timestamp automatically
CREATE TRIGGER IF NOT EXISTS update_feedbacks_timestamp 
AFTER UPDATE ON feedbacks
BEGIN
    UPDATE feedbacks SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- =============================================
-- INITIAL SEED DATA (Sample Feedback for Testing)
-- =============================================

-- Insert sample feedback for testing
INSERT OR IGNORE INTO feedbacks (
    customer_name, 
    customer_email, 
    feedback_text, 
    category, 
    sentiment, 
    sentiment_score, 
    confidence, 
    priority, 
    priority_reason, 
    complaint_type, 
    is_urgent, 
    is_processed
) VALUES 
    ('John Doe', 'john@example.com', 'The product is amazing! Works perfectly and customer service was great.', 'product', 'positive', 0.85, 0.92, 'P3', 'Positive feedback - low priority', 'other', 0, 1),
    
    ('Jane Smith', 'jane@example.com', 'App keeps crashing every time I try to checkout. This is urgent! Need fix ASAP.', 'bug', 'negative', 0.15, 0.88, 'P0', 'URGENT - Critical bug affecting checkout', 'bug', 1, 1),
    
    ('Bob Wilson', 'bob@example.com', 'Billing issue - was charged twice for same order. Please refund immediately.', 'billing', 'negative', 0.25, 0.85, 'P1', 'High priority - billing error', 'billing', 1, 1),
    
    ('Alice Brown', 'alice@example.com', 'Good product but shipping was slow. Took 2 weeks to arrive.', 'service', 'mixed', 0.55, 0.75, 'P2', 'Mixed feedback - address shipping concerns', 'support', 0, 1),
    
    ('Charlie Davis', 'charlie@example.com', 'Love the new features! The dashboard is much better now.', 'product', 'positive', 0.90, 0.95, 'P3', 'Positive feature feedback', 'feature_request', 0, 1),
    
    ('Diana Miller', 'diana@example.com', 'Customer support ignored my emails for 3 days. Very frustrated!!!', 'support', 'negative', 0.20, 0.82, 'P1', 'High priority - support escalation', 'support', 1, 1),
    
    ('Eve Thompson', 'eve@example.com', 'The mobile app UI is confusing. Hard to find basic features.', 'product', 'negative', 0.35, 0.78, 'P2', 'Usability issue', 'feature_request', 0, 1),
    
    ('Frank Castle', 'frank@example.com', 'Everything works fine. No complaints.', 'product', 'neutral', 0.50, 0.90, 'P3', 'Neutral feedback', 'other', 0, 1),
    
    ('Grace Lee', 'grace@example.com', 'Data export feature would be very helpful for our team. Please consider adding.', 'product', 'neutral', 0.60, 0.85, 'P2', 'Feature request', 'feature_request', 0, 1),
    
    ('Henry Adams', 'henry@example.com', 'Security concern - password reset link expired too quickly.', 'support', 'negative', 0.40, 0.80, 'P1', 'Security issue needs attention', 'support', 1, 1);

-- =============================================
-- VIEWS for COMMON QUERIES
-- =============================================

-- View: Urgent feedback summary
CREATE VIEW IF NOT EXISTS urgent_feedback_view AS
SELECT 
    id,
    customer_name,
    feedback_text,
    sentiment,
    priority,
    priority_reason,
    complaint_type,
    created_at
FROM feedbacks
WHERE priority IN ('P0', 'P1') 
    AND is_processed = 1
ORDER BY 
    CASE priority 
        WHEN 'P0' THEN 1 
        WHEN 'P1' THEN 2 
    END,
    created_at DESC;

-- View: Daily sentiment summary
CREATE VIEW IF NOT EXISTS daily_sentiment_summary AS
SELECT 
    DATE(created_at) as date,
    COUNT(*) as total_feedbacks,
    SUM(CASE WHEN sentiment = 'positive' THEN 1 ELSE 0 END) as positive_count,
    SUM(CASE WHEN sentiment = 'negative' THEN 1 ELSE 0 END) as negative_count,
    SUM(CASE WHEN sentiment = 'neutral' THEN 1 ELSE 0 END) as neutral_count,
    SUM(CASE WHEN sentiment = 'mixed' THEN 1 ELSE 0 END) as mixed_count,
    AVG(sentiment_score) as avg_sentiment_score
FROM feedbacks
WHERE is_processed = 1
GROUP BY DATE(created_at)
ORDER BY date DESC;

-- View: Priority distribution
CREATE VIEW IF NOT EXISTS priority_distribution AS
SELECT 
    priority,
    COUNT(*) as count,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM feedbacks WHERE is_processed = 1), 2) as percentage
FROM feedbacks
WHERE is_processed = 1
GROUP BY priority
ORDER BY 
    CASE priority 
        WHEN 'P0' THEN 1 
        WHEN 'P1' THEN 2 
        WHEN 'P2' THEN 3 
        WHEN 'P3' THEN 4 
    END;

-- =============================================
-- STORED PROCEDURES (SQLite uses functions)
-- =============================================

-- Function to get feedback statistics
-- Note: SQLite doesn't support stored procedures natively
-- These are provided as templates for application logic

/*
-- Example application query for stats:
SELECT 
    COUNT(*) as total,
    AVG(sentiment_score) as avg_score,
    SUM(CASE WHEN is_urgent = 1 THEN 1 ELSE 0 END) as urgent_count
FROM feedbacks 
WHERE created_at >= datetime('now', '-30 days');
*/

-- =============================================
-- CLEANUP OLD DATA (Optional - for maintenance)
-- =============================================

-- Delete feedback older than 1 year (uncomment to use)
-- DELETE FROM feedbacks WHERE created_at < datetime('now', '-1 year');

-- Delete reports older than 6 months (uncomment to use)
-- DELETE FROM reports WHERE created_at < datetime('now', '-6 months');

-- =============================================
-- DATABASE MAINTENANCE
-- =============================================

-- Vacuum to optimize database (run occasionally)
-- VACUUM;

-- Analyze to update statistics for query optimizer
-- ANALYZE;

-- =============================================
-- END OF MIGRATION SCRIPT
-- =============================================

-- Print success message
SELECT '✅ Database migration completed successfully!' as status;
SELECT '📊 Tables created: feedbacks, reports, users' as info;
SELECT '🔍 Indexes created: 12 indexes for performance' as info;
SELECT '📈 Views created: urgent_feedback_view, daily_sentiment_summary, priority_distribution' as info;
SELECT '💾 Sample data inserted: 10 feedback entries' as info;