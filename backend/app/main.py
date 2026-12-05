
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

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
    duration: int


@app.get("/")
def home():
    return {"message": "AI Personal Learning Coach API is running!"}


@app.post("/generate-plan")
def generate_plan(request: LearningRequest):
    return {
        "message": "Learning plan request received successfully!",
        "career_goal": request.career_goal,
        "experience": request.experience,
        "skills": request.skills,
        "duration": request.duration
    }
