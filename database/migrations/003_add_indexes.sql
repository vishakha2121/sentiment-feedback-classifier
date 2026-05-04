-- =============================================
-- MIGRATION: 003_add_indexes.sql
-- Description: Add additional indexes for performance optimization
-- Date: 2024-01-01
-- =============================================

-- Additional indexes for feedbacks table
CREATE INDEX IF NOT EXISTS idx_feedbacks_is_processed ON feedbacks(is_processed);
CREATE INDEX IF NOT EXISTS idx_feedbacks_is_urgent ON feedbacks(is_urgent);
CREATE INDEX IF NOT EXISTS idx_feedbacks_priority_created ON feedbacks(priority, created_at);
CREATE INDEX IF NOT EXISTS idx_feedbacks_sentiment_score ON feedbacks(sentiment_score);
CREATE INDEX IF NOT EXISTS idx_feedbacks_confidence ON feedbacks(confidence);

-- Full-text search index for feedback text (SQLite FTS5)
-- Note: This creates a virtual table for full-text search
CREATE VIRTUAL TABLE IF NOT EXISTS feedbacks_fts USING fts5(
    feedback_text,
    content=feedbacks,
    content_rowid=id
);

-- Trigger to keep FTS index in sync
CREATE TRIGGER IF NOT EXISTS feedbacks_fts_insert AFTER INSERT ON feedbacks BEGIN
    INSERT INTO feedbacks_fts(rowid, feedback_text) VALUES (NEW.id, NEW.feedback_text);
END;

CREATE TRIGGER IF NOT EXISTS feedbacks_fts_update AFTER UPDATE ON feedbacks BEGIN
    UPDATE feedbacks_fts SET feedback_text = NEW.feedback_text WHERE rowid = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS feedbacks_fts_delete AFTER DELETE ON feedbacks BEGIN
    DELETE FROM feedbacks_fts WHERE rowid = OLD.id;
END;

-- Index for date range queries with sentiment
CREATE INDEX IF NOT EXISTS idx_feedbacks_date_sentiment ON feedbacks(date(created_at), sentiment);

-- Index for analytics aggregation queries
CREATE INDEX IF NOT EXISTS idx_feedbacks_analytics ON feedbacks(created_at, sentiment, priority);

-- Optimize query for urgent feedback
CREATE INDEX IF NOT EXISTS idx_feedbacks_urgent_priority ON feedbacks(is_urgent, priority, created_at);

-- Analyze tables to update statistics
ANALYZE feedbacks;
ANALYZE reports;

-- Migration record
INSERT INTO migrations (version, name, executed_at) 
VALUES ('003', 'add_indexes', CURRENT_TIMESTAMP)
ON CONFLICT(version) DO NOTHING;

-- Show index statistics
SELECT 
    name as index_name,
    tbl_name as table_name
FROM sqlite_master 
WHERE type='index' 
ORDER BY tbl_name, name;

-- Verify performance optimization
SELECT '✅ Additional indexes created successfully' as status;