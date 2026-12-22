
from uuid import uuid4
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.interview_service import (
    generate_interview_questions,
    evaluate_interview
)


router = APIRouter(tags=["AI Mock Interview"])


# ==========================================
# TEMPORARY INTERVIEW STORAGE
# ==========================================

interview_storage = {}


# ==========================================
# REQUEST MODELS
# ==========================================

class InterviewRequest(BaseModel):

    career_goal: str = Field(
        min_length=1,
        max_length=200
    )

    topic: str = Field(
        min_length=1,
        max_length=200
    )

    experience: Literal[
        "Beginner",
        "Intermediate",
        "Advanced"
    ]

    number_of_questions: int = Field(
        ge=1,
        le=20
    )


class InterviewAnswer(BaseModel):

    question_id: int = Field(ge=1)

    answer: str = Field(
        min_length=1,
        max_length=5000
    )


class SubmitInterviewRequest(BaseModel):

    interview_id: str = Field(min_length=1)

    answers: list[InterviewAnswer] = Field(
        min_length=1,
        max_length=20
    )


# ==========================================
# GENERATE INTERVIEW
# ==========================================

@router.post("/generate-interview")
def generate_interview(request: InterviewRequest):

    try:

        questions = generate_interview_questions(
            career_goal=request.career_goal,
            topic=request.topic,
            experience=request.experience,
            number_of_questions=request.number_of_questions
        )

        interview_id = str(uuid4())

        interview_storage[interview_id] = {
            "career_goal": request.career_goal,
            "topic": request.topic,
            "experience": request.experience,
            "questions": questions
        }

        return {
            "message": "Interview questions generated successfully!",
            "interview_id": interview_id,
            "career_goal": request.career_goal,
            "topic": request.topic,
            "experience": request.experience,
            "questions": questions
        }

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate interview: {str(error)}"
        )


# ==========================================
# SUBMIT AND EVALUATE INTERVIEW
# ==========================================

@router.post("/submit-interview")
def submit_interview(request: SubmitInterviewRequest):

    # Check interview ID
    interview_data = interview_storage.get(request.interview_id)

    if interview_data is None:
        raise HTTPException(
            status_code=404,
            detail="Interview not found. Generate a new interview."
        )

    # Convert answers list into dictionary
    answers_dict = {}

    for item in request.answers:

        if item.question_id in answers_dict:
            raise HTTPException(
                status_code=400,
                detail="Duplicate question IDs are not allowed."
            )

        answers_dict[item.question_id] = item.answer

    questions = interview_data["questions"]

    expected_ids = {
        question["question_id"]
        for question in questions
    }

    received_ids = set(answers_dict.keys())

    # Check all questions are answered
    if received_ids != expected_ids:

        raise HTTPException(
            status_code=400,
            detail="Please submit exactly one answer for every question."
        )

    try:

        evaluation = evaluate_interview(
            career_goal=interview_data["career_goal"],
            topic=interview_data["topic"],
            interview_questions=questions,
            answers=answers_dict
        )

        return {
            "message": "Interview evaluated successfully!",
            "interview_id": request.interview_id,
            "career_goal": interview_data["career_goal"],
            "topic": interview_data["topic"],
            **evaluation
        }

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Failed to evaluate interview: {str(error)}"
        )
