-- =============================================
-- MIGRATION: 001_create_feedback_table.sql
-- Description: Create feedbacks table for storing customer feedback
-- Date: 2024-01-01
-- =============================================

-- Create feedbacks table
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

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_feedbacks_sentiment ON feedbacks(sentiment);
CREATE INDEX IF NOT EXISTS idx_feedbacks_priority ON feedbacks(priority);
CREATE INDEX IF NOT EXISTS idx_feedbacks_created_at ON feedbacks(created_at);
CREATE INDEX IF NOT EXISTS idx_feedbacks_category ON feedbacks(category);
CREATE INDEX IF NOT EXISTS idx_feedbacks_complaint_type ON feedbacks(complaint_type);

-- Create composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_feedbacks_sentiment_priority ON feedbacks(sentiment, priority);
CREATE INDEX IF NOT EXISTS idx_feedbacks_created_sentiment ON feedbacks(created_at, sentiment);

-- Create trigger to auto-update updated_at
CREATE TRIGGER IF NOT EXISTS update_feedbacks_timestamp 
AFTER UPDATE ON feedbacks
BEGIN
    UPDATE feedbacks SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Migration record
INSERT INTO migrations (version, name, executed_at) 
VALUES ('001', 'create_feedback_table', CURRENT_TIMESTAMP)
ON CONFLICT(version) DO NOTHING;

-- Verify table creation
SELECT '✅ Table "feedbacks" created successfully' as status;
SELECT COUNT(*) as table_exists FROM sqlite_master WHERE type='table' AND name='feedbacks';