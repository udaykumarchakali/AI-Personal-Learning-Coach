
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.progress_service import (
    initialize_database,
    save_progress,
    get_progress,
)

router = APIRouter(
    prefix="/progress",
    tags=["User Progress"]
)

# Initialize SQLite database
initialize_database()


# Request model for lesson completion
class LessonProgressRequest(BaseModel):
    topic: str = Field(min_length=1, max_length=200)


# Request model for quiz and interview completion
class AssessmentProgressRequest(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    score: float = Field(ge=0)
    total: float = Field(gt=0)
    percentage: float = Field(ge=0, le=100)


# 1. Save completed lesson
@router.post("/lesson-completed")
def complete_lesson(request: LessonProgressRequest):
    try:
        save_progress(
            activity_type="lesson",
            title=request.topic.strip()
        )

        return {
            "message": "Lesson completion saved successfully!"
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Unable to save lesson progress."
        ) from error


# 2. Save completed quiz
@router.post("/quiz-completed")
def complete_quiz(request: AssessmentProgressRequest):

    if request.score > request.total:
        raise HTTPException(
            status_code=400,
            detail="Score cannot be greater than total questions."
        )

    try:
        save_progress(
            activity_type="quiz",
            title=request.title.strip(),
            score=request.score,
            total=request.total,
            percentage=request.percentage
        )

        return {
            "message": "Quiz progress saved successfully!"
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Unable to save quiz progress."
        ) from error


# 3. Save completed interview
@router.post("/interview-completed")
def complete_interview(request: AssessmentProgressRequest):

    if request.score > request.total:
        raise HTTPException(
            status_code=400,
            detail="Score cannot be greater than total questions."
        )

    try:
        save_progress(
            activity_type="interview",
            title=request.title.strip(),
            score=request.score,
            total=request.total,
            percentage=request.percentage
        )

        return {
            "message": "Interview progress saved successfully!"
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Unable to save interview progress."
        ) from error


# 4. Get user progress dashboard data
@router.get("")
def read_progress():
    try:
        return get_progress()

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve progress."
        ) from error
