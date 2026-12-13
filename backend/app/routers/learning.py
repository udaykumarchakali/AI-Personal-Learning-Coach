
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.ai_service import generate_learning_plan
from app.services.markdown_service import prepare_markdown

router = APIRouter()


# Request Model
class LearningRequest(BaseModel):
    career_goal: str
    experience: str
    skills: str
    duration: int = Field(ge=1, le=365)


# Response Model
class LearningResponse(BaseModel):
    message: str
    learning_plan: str


# API Endpoint
@router.post("/generate-plan", response_model=LearningResponse)
def generate_plan(request: LearningRequest):

    try:
        # Generate learning plan using AI
        plan = generate_learning_plan(
            request.career_goal,
            request.experience,
            request.skills,
            request.duration
        )

        # Prepare Markdown content
        prepared_plan = prepare_markdown(plan)

        # Return API response
        return {
            "message": "AI learning plan generated successfully!",
            "learning_plan": prepared_plan
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"AI generation failed: {str(e)}"
        )
