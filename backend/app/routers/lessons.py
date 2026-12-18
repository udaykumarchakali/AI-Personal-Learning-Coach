
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.lesson_service import generate_daily_lesson
 
#  Create Router
 
router = APIRouter(tags=["Daily Learning Lessons"])

 
#  Request Model
  
class LessonRequest(BaseModel):

    career_goal: str = Field(min_length=1, max_length=200)

    day: int = Field(ge=1, le=365)

    topic: str = Field(min_length=1, max_length=200)

    learning_context: str = Field(default="", max_length=10000)

 
#  Response Model
 
class LessonResponse(BaseModel):

    lesson: str
 
# 4. Generate Daily Lesson API
 
@router.post(
    "/generate-lesson",
    response_model=LessonResponse
)
def create_daily_lesson(request: LessonRequest):

    # Remove unnecessary spaces
    career_goal = request.career_goal.strip()
    topic = request.topic.strip()

    # Validate empty values
    if not career_goal:
        raise HTTPException(
            status_code=400,
            detail="Career goal cannot be empty."
        )

    if not topic:
        raise HTTPException(
            status_code=400,
            detail="Topic cannot be empty."
        )

    try:

        # Call AI lesson service
        lesson = generate_daily_lesson(
            career_goal=career_goal,
            day=request.day,
            topic=topic,
            learning_context=request.learning_context
        )

        return LessonResponse(lesson=lesson)

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:

        print("Daily Lesson API Error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to generate the daily lesson. Please try again."
        )
