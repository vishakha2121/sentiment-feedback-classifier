-- =============================================
-- MIGRATION: 002_create_reports_table.sql
-- Description: Create reports table for storing generated reports
-- Date: 2024-01-01
-- =============================================

-- Create reports table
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

-- Create indexes for reports table
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at);
CREATE INDEX IF NOT EXISTS idx_reports_type ON reports(report_type);
CREATE INDEX IF NOT EXISTS idx_reports_date_range ON reports(date_range_start, date_range_end);

-- Create composite index for report queries
CREATE INDEX IF NOT EXISTS idx_reports_type_created ON reports(report_type, created_at);

-- Create view for recent reports
CREATE VIEW IF NOT EXISTS recent_reports_view AS
SELECT 
    id,
    title,
    report_type,
    total_feedbacks,
    positive_count,
    negative_count,
    neutral_count,
    mixed_count,
    created_at
FROM reports
ORDER BY created_at DESC
LIMIT 100;

-- Migration record
INSERT INTO migrations (version, name, executed_at) 
VALUES ('002', 'create_reports_table', CURRENT_TIMESTAMP)
ON CONFLICT(version) DO NOTHING;

-- Verify table creation
SELECT '✅ Table "reports" created successfully' as status;
SELECT COUNT(*) as table_exists FROM sqlite_master WHERE type='table' AND name='reports';