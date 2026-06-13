import os
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import router as api_router
from app.core.config import settings

app = FastAPI(
    title="Legal Document Summarizer & Risk Analyzer AI Service",
    description="Python FastAPI Service for OCR parsing, embedding, and semantic legal text processing",
    version="1.0.0"
)

# Set CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to Node backend and React frontend origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(api_router)

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "AI contract engine",
        "llm_provider": settings.LLM_PROVIDER
    }

if __name__ == "__main__":
    print(f"Starting AI service on {settings.HOST}:{settings.PORT}")
    uvicorn.run("main:app", host=settings.HOST, port=settings.PORT, reload=True)
