from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from .config import config
from .database import init_db, get_db
from .routes import feedback, analytics, reports
import time
import logging

# Setup logging
logging.basicConfig(
    level=logging.INFO if not config.DEBUG else logging.DEBUG,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title=config.APP_NAME,
    version=config.APP_VERSION,
    description="Sentiment Aware Customer Feedback Classifier with Priority-Based Actionable Reports",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS (for React frontend) - FIXED
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],  # Allow all methods
    allow_headers=["*"],  # Allow all headers
)

# Request logging middleware
@app.middleware("http")
async def log_requests(request, call_next):
    """Log all incoming requests and their processing time"""
    start_time = time.time()
    
    # Log request
    logger.info(f"Request: {request.method} {request.url.path}")
    
    try:
        # Process request
        response = await call_next(request)
        
        # Calculate processing time
        process_time = time.time() - start_time
        response.headers["X-Process-Time"] = str(process_time)
        
        # Log response
        logger.info(f"Response: {response.status_code} - Time: {process_time:.3f}s")
        
        return response
    except Exception as e:
        logger.error(f"Error processing request: {str(e)}")
        process_time = time.time() - start_time
        return JSONResponse(
            status_code=500,
            content={
                "success": False,
                "error": "Internal server error",
                "message": str(e) if config.DEBUG else "Something went wrong"
            }
        )

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Handle all unhandled exceptions"""
    logger.error(f"Unhandled exception: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "success": False,
            "error": "Internal server error",
            "message": str(exc) if config.DEBUG else "Something went wrong"
        }
    )

# Root endpoint
@app.get("/")
async def root():
    """Welcome endpoint"""
    return {
        "success": True,
        "message": f"Welcome to {config.APP_NAME} API",
        "version": config.APP_VERSION,
        "docs_url": "/docs",
        "status": "running"
    }

# Health check endpoint
@app.get("/health")
async def health_check(db=Depends(get_db)):
    """Health check endpoint for monitoring"""
    try:
        # Check database connection
        db.execute("SELECT 1")
        db_status = "healthy"
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"
    
    return {
        "success": True,
        "status": "healthy",
        "database": db_status,
        "gemini_api": "configured" if config.GEMINI_API_KEY else "not configured"
    }

# Include routers
app.include_router(feedback.router, prefix="/api/feedback", tags=["Feedback"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["Analytics"])
app.include_router(reports.router, prefix="/api/reports", tags=["Reports"])

# Startup event
@app.on_event("startup")
async def startup_event():
    """Run when application starts"""
    logger.info(f"Starting {config.APP_NAME} v{config.APP_VERSION}")
    
    # Initialize database
    try:
        init_db()
        logger.info("Database initialized successfully")
    except Exception as e:
        logger.error(f"Failed to initialize database: {str(e)}")
        raise
    
    # Check Gemini API key
    if not config.GEMINI_API_KEY:
        logger.warning("⚠️ GEMINI_API_KEY not set! Sentiment analysis will not work.")
    else:
        logger.info("✅ Gemini API key configured")
    
    logger.info(f"Server running at: http://localhost:8000")
    logger.info(f"API Documentation: http://localhost:8000/docs")

# Shutdown event
@app.on_event("shutdown")
async def shutdown_event():
    """Run when application shuts down"""
    logger.info(f"Shutting down {config.APP_NAME}")
    logger.info("Goodbye! 👋")

# Run with: uvicorn app.main:app --reload
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=config.DEBUG
    )