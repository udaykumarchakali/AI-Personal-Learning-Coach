
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import pdf, assistant, lessons, quiz
from app.routers.learning import router as learning_router
from app.routers.interview import router as interview_router
from app.routers import progress
from app.routers import progress
app = FastAPI(
    title="AI Personal Learning Coach API",
    description="AI-powered personalized learning and career coaching application",
    version="1.0.0"
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register routers
app.include_router(assistant.router)
app.include_router(learning_router)
app.include_router(pdf.router)
app.include_router(lessons.router)
app.include_router(quiz.router)
app.include_router(interview_router)
app.include_router(progress.router)
app.include_router(progress.router)
@app.get("/")
def home():
    return {
        "message": "AI Personal Learning Coach API is running!"
    }
