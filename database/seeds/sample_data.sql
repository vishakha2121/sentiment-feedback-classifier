-- =============================================
-- SEED DATA: sample_data.sql
-- Description: Insert sample feedback data for testing and demonstration
-- Date: 2024-01-01
-- =============================================

-- Clear existing sample data (optional - uncomment if needed)
-- DELETE FROM feedbacks WHERE customer_email LIKE '%@example.com';

-- Insert sample feedback data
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
    is_processed,
    key_phrases,
    actionable_insights,
    created_at
) VALUES 
    -- Positive feedback examples
    ('John Doe', 'john.doe@example.com', 
     'The product is absolutely amazing! Works perfectly and customer service was exceptional. Will definitely recommend to friends.', 
     'product', 'positive', 0.92, 0.95, 'P3', 
     'Positive feedback - low priority action needed', 'other', 0, 1,
     '["amazing product","exceptional service","recommend to friends"]',
     '["Continue excellent service","Maintain product quality"]',
     datetime('now', '-30 days')),

    ('Sarah Johnson', 'sarah.j@example.com', 
     'Love the new features! The dashboard is much more intuitive now. Great job team!', 
     'product', 'positive', 0.88, 0.92, 'P3',
     'Positive feature feedback - low priority', 'feature_request', 0, 1,
     '["love new features","intuitive dashboard","great job"]',
     '["Keep improving UI/UX","Continue feature development"]',
     datetime('now', '-25 days')),

    -- Negative/Urgent feedback examples
    ('Jane Smith', 'jane.smith@example.com', 
     'URGENT: App keeps crashing every time I try to checkout. This is critical! Need fix ASAP. Lost 3 orders because of this bug.', 
     'bug', 'negative', 0.12, 0.88, 'P0',
     'CRITICAL - Immediate action required. Checkout crash affecting revenue', 'bug', 1, 1,
     '["app crashing","checkout issue","lost orders","urgent"]',
     '["Immediately investigate checkout crash","Deploy hotfix","Test checkout flow","Notify affected customers"]',
     datetime('now', '-20 days')),

    ('Bob Wilson', 'bob.wilson@example.com', 
     'Billing issue - was charged twice for same order #ORD-12345. Please refund immediately. This is unacceptable.', 
     'billing', 'negative', 0.18, 0.85, 'P1',
     'High priority - billing error requiring immediate refund', 'billing', 1, 1,
     '["double charged","billing issue","refund needed"]',
     '["Process refund immediately","Check for similar issues","Update billing system"]',
     datetime('now', '-15 days')),

    ('Mike Brown', 'mike.b@example.com', 
     'Customer support has been ignoring my emails for 5 days. Very frustrated with the lack of response!', 
     'support', 'negative', 0.15, 0.82, 'P1',
     'High priority - support escalation needed', 'support', 1, 1,
     '["ignored emails","no response","frustrated"]',
     '["Contact customer immediately","Review support ticket system","Improve response time"]',
     datetime('now', '-12 days')),

    -- Mixed feedback examples
    ('Alice Brown', 'alice.brown@example.com', 
     'Good product overall but shipping was extremely slow. Took 2 weeks to arrive. Customer service was helpful though.', 
     'service', 'mixed', 0.55, 0.78, 'P2',
     'Mixed feedback - address shipping concerns', 'support', 0, 1,
     '["good product","slow shipping","helpful service"]',
     '["Review shipping partners","Improve delivery times","Maintain good customer service"]',
     datetime('now', '-10 days')),

    -- Neutral feedback examples
    ('Charlie Davis', 'charlie.d@example.com', 
     'The product works as expected. No major issues to report.', 
     'product', 'neutral', 0.50, 0.90, 'P3',
     'Neutral feedback - routine', 'other', 0, 1,
     '["works as expected","no issues"]',
     '["Continue monitoring","Look for improvement opportunities"]',
     datetime('now', '-8 days')),

    -- Feature request examples
    ('Grace Lee', 'grace.lee@example.com', 
     'Data export feature would be very helpful for our team analytics. Please consider adding CSV export.', 
     'product', 'neutral', 0.62, 0.85, 'P2',
     'Feature request from enterprise customer', 'feature_request', 0, 1,
     '["data export","CSV export","analytics"]',
     '["Evaluate CSV export feature","Prioritize for next sprint","Contact customer for details"]',
     datetime('now', '-5 days')),

    ('David Kim', 'david.k@example.com', 
     'Would love to see dark mode added to the mobile app. Using it late at night and bright screen hurts eyes.', 
     'product', 'neutral', 0.58, 0.80, 'P2',
     'Usability improvement request', 'feature_request', 0, 1,
     '["dark mode","mobile app","usability"]',
     '["Add dark mode to roadmap","Consider user comfort","Improve night time experience"]',
     datetime('now', '-3 days')),

    -- Additional positive feedback
    ('Emma Watson', 'emma.w@example.com', 
     'Best customer service experience ever! Agent went above and beyond to help me resolve my issue.', 
     'support', 'positive', 0.95, 0.96, 'P3',
     'Excellent support feedback', 'support', 0, 1,
     '["best service","went above and beyond","resolved issue"]',
     '["Recognize support agent","Share as training example","Maintain service standards"]',
     datetime('now', '-2 days')),

    ('Tom Harris', 'tom.h@example.com', 
     'The mobile app UI is confusing for new users. Hard to find basic features. Please improve onboarding.', 
     'product', 'negative', 0.32, 0.75, 'P2',
     'Usability issue affecting new users', 'feature_request', 0, 1,
     '["confusing UI","hard to find features","poor onboarding"]',
     '["Improve onboarding flow","Add guided tour","Simplify navigation","Create video tutorials"]',
     datetime('now', '-1 day')),

    ('Lisa Chen', 'lisa.c@example.com', 
     'Security concern - password reset link expired too quickly (5 minutes). Need longer expiration time.', 
     'support', 'negative', 0.38, 0.80, 'P1',
     'Security/Usability concern', 'support', 1, 1,
     '["password reset","expired quickly","security concern"]',
     '["Increase reset link expiry","Review security policy","Notify affected users"]',
     datetime('now', '-1 day'));

-- Insert sample report data
INSERT OR IGNORE INTO reports (
    title,
    description,
    report_data,
    report_type,
    date_range_start,
    date_range_end,
    total_feedbacks,
    positive_count,
    negative_count,
    neutral_count,
    mixed_count,
    created_at
) VALUES 
    (
        'Sentiment Analysis Report - Last 30 Days',
        'Comprehensive sentiment analysis of customer feedback from the last 30 days',
        '{"sentiment_stats":{"positive":4,"negative":5,"neutral":2,"mixed":1},"key_findings":["High negative sentiment due to checkout crash","Positive feedback on product features","Billing issues need attention"],"recommendations":["Fix checkout crash immediately","Improve billing system","Enhance customer support"]}',
        'sentiment_summary',
        datetime('now', '-30 days'),
        datetime('now'),
        12, 4, 5, 2, 1,
        datetime('now', '-1 day')
    );

-- Create summary views
CREATE VIEW IF NOT EXISTS feedback_summary AS
SELECT 
    date(created_at) as date,
    COUNT(*) as total,
    SUM(CASE WHEN sentiment = 'positive' THEN 1 ELSE 0 END) as positive,
    SUM(CASE WHEN sentiment = 'negative' THEN 1 ELSE 0 END) as negative,
    SUM(CASE WHEN sentiment = 'neutral' THEN 1 ELSE 0 END) as neutral,
    SUM(CASE WHEN sentiment = 'mixed' THEN 1 ELSE 0 END) as mixed,
    AVG(sentiment_score) as avg_sentiment
FROM feedbacks
WHERE is_processed = 1
GROUP BY date(created_at)
ORDER BY date DESC;

-- Verify seed data
SELECT '✅ Sample data inserted successfully' as status;
SELECT COUNT(*) as total_feedbacks FROM feedbacks;
SELECT COUNT(*) as total_reports FROM reports;
SELECT 
    sentiment,
    COUNT(*) as count,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM feedbacks), 2) as percentage
FROM feedbacks
WHERE is_processed = 1
GROUP BY sentiment;