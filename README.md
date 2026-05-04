# 🚀 Sentiment Aware Customer Feedback Classifier

An AI-powered customer feedback analysis platform that automatically analyzes sentiment, classifies priorities, and generates actionable reports.

[![Python](https://img.shields.io/badge/Python-3.9+-blue.svg)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104-green.svg)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18.2-blue.svg)](https://reactjs.org)
[![Gemini](https://img.shields.io/badge/Gemini-AI-orange.svg)](https://deepmind.google/technologies/gemini/)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Installation](#installation)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

---

## 📖 Overview

The **Sentiment Aware Customer Feedback Classifier** is a full-stack application that helps businesses automatically analyze customer feedback using Google's Gemini AI. It extracts sentiment, identifies key phrases, classifies urgency (P0-P3), and provides actionable insights with interactive dashboards and exportable reports.

### Why This Project Stands Out

- ⭐ **End-to-end real-world pipeline** - Complete full-stack implementation
- ⭐ **Practical LLM application** - Real AI integration with business value
- ⭐ **Modern tech stack** - FastAPI + React + AI
- ⭐ **Production-ready architecture** - Clean separation of concerns

---

## ✨ Features

### AI-Powered Analysis
- ✅ **Sentiment Detection** - Positive, Negative, Neutral, Mixed
- ✅ **Priority Classification** - P0 (Critical) to P3 (Low)
- ✅ **Key Phrase Extraction** - Identifies important topics
- ✅ **Actionable Insights** - Specific action items from feedback
- ✅ **Complaint Type Detection** - Bug, Support, Billing, Feature Request

### Interactive Dashboard
- ✅ **Real-time Statistics** - Total feedback, urgent issues, sentiment scores
- ✅ **Interactive Charts** - Bar, line, pie, area, radial charts
- ✅ **Priority Distribution** - Visual breakdown by urgency
- ✅ **Recent Activity** - Latest feedback entries
- ✅ **Quick Actions** - Submit feedback, generate reports

### Feedback Management
- ✅ **Submit Feedback** - Form with validation and AI analysis
- ✅ **View All Feedback** - Paginated list with filters
- ✅ **Search & Filter** - By sentiment, priority, category
- ✅ **Edit/Delete** - Full CRUD operations
- ✅ **Reprocess** - Re-analyze existing feedback

### Reporting System
- ✅ **Report Generation** - Sentiment summary, priority report, detailed analysis
- ✅ **Date Range Selection** - Custom date ranges for reports
- ✅ **Export Options** - JSON, CSV, PDF formats
- ✅ **Report Comparison** - Compare two reports
- ✅ **Auto Reports** - Quick 30-day report generation

### Modern UI/UX
- ✅ **Dark/Light Mode** - Theme switcher with system preference
- ✅ **Responsive Design** - Works on desktop, tablet, mobile
- ✅ **Real-time Updates** - Live dashboard refresh
- ✅ **Loading Skeletons** - Smooth loading experience
- ✅ **Toast Notifications** - User feedback actions

---

## 🛠️ Tech Stack

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| FastAPI | 0.104.1 | REST API framework |
| SQLAlchemy | 2.0.23 | ORM for database |
| SQLite | 3.x | Embedded database |
| Google Gemini AI | 0.3.2 | AI sentiment analysis |
| Pydantic | 2.5.0 | Data validation |
| Uvicorn | 0.24.0 | ASGI server |

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.2.0 | UI framework |
| React Router | 6.20.0 | Navigation |
| Axios | 1.6.2 | API client |
| Recharts | 2.10.3 | Data visualization |
| CSS-in-JS | - | Component styling |

### Development Tools
- **Python 3.9+** - Backend runtime
- **Node.js 16+** - Frontend runtime
- **Git** - Version control
- **Pytest** - Backend testing
- **Jest** - Frontend testing

---

## 🚀 Quick Start

### Prerequisites
- Python 3.9 or higher
- Node.js 16 or higher
- Git (optional)
- Google Gemini API key (free)

### 5-Minute Setup

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/sentiment-feedback-classifier.git
cd sentiment-feedback-classifier

# 2. Setup Backend
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
echo "GEMINI_API_KEY=your_api_key_here" > .env
python run.py

# 3. Setup Frontend (new terminal)
cd frontend
npm install
npm start

# 4. Open browser
# Frontend: http://localhost:3000
# API Docs: http://localhost:8000/docs