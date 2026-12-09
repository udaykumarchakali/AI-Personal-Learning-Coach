
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from app.services.ai_service import generate_learning_plan

app = FastAPI(title="AI Personal Learning Coach API")

# Allow React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class LearningRequest(BaseModel):
    career_goal: str
    experience: str
    skills: str
    duration: int = Field(
        ge=1,
        le=365,
        description="Learning duration must be between 1 and 365 days"
    )


@app.get("/")
def home():
    return {"message": "AI Personal Learning Coach API is running!"}


@app.post("/generate-plan")
def generate_plan(request: LearningRequest):

    plan = generate_learning_plan(
        request.career_goal,
        request.experience,
        request.skills,
        request.duration
    )

    return {
        "message": "AI learning plan generated successfully!",
        "learning_plan": plan
    }
