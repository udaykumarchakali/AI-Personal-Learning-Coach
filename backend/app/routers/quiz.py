
from uuid import uuid4
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.quiz_service import generate_quiz


router = APIRouter(tags=["Weekly Quiz"])

# Temporary in-memory storage.
# Quiz data remains available after submission so users can retry.
quiz_storage = {}


# ==========================================
# REQUEST AND RESPONSE MODELS
# ==========================================

class QuizRequest(BaseModel):
    career_goal: str = Field(min_length=1, max_length=200)
    topic: str = Field(min_length=1, max_length=200)
    number_of_questions: int = Field(default=5, ge=1, le=20)


class QuizQuestion(BaseModel):
    question: str
    options: dict[str, str]


class QuizResponse(BaseModel):
    quiz_id: str
    questions: list[QuizQuestion]


class QuizSubmitRequest(BaseModel):
    quiz_id: str = Field(min_length=1)
    answers: dict[int, Literal["A", "B", "C", "D"]]


class QuestionResult(BaseModel):
    question: str
    selected_answer: str | None
    correct_answer: str
    is_correct: bool
    explanation: str


class QuizResultResponse(BaseModel):
    score: int
    total_questions: int
    percentage: float
    results: list[QuestionResult]


# ==========================================
# GENERATE QUIZ API
# ==========================================

@router.post("/generate-quiz", response_model=QuizResponse)
def create_quiz(request: QuizRequest):

    try:
        questions = generate_quiz(
            career_goal=request.career_goal.strip(),
            topic=request.topic.strip(),
            number_of_questions=request.number_of_questions
        )

        if not questions:
            raise ValueError("AI did not generate any questions.")

        quiz_id = str(uuid4())

        # Store complete quiz, including correct answers.
        quiz_storage[quiz_id] = questions

        print("\n========== QUIZ GENERATED ==========")
        print("Generated Quiz ID:", quiz_id)
        print("Total Questions:", len(questions))
        print("Available Quiz IDs:", list(quiz_storage.keys()))
        print("====================================\n")

        # Do not expose correct answers to the frontend.
        public_questions = [
            QuizQuestion(
                question=question["question"],
                options=question["options"]
            )
            for question in questions
        ]

        return QuizResponse(
            quiz_id=quiz_id,
            questions=public_questions
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        print("Quiz API Error:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to generate quiz. Please try again."
        )


# ==========================================
# SUBMIT QUIZ API
# ==========================================

@router.post("/submit-quiz", response_model=QuizResultResponse)
def submit_quiz(request: QuizSubmitRequest):

    print("\n========== QUIZ SUBMISSION ==========")
    print("Received Quiz ID:", repr(request.quiz_id))
    print("Available Quiz IDs:", list(quiz_storage.keys()))

    # Find the quiz using the exact ID.
    questions = quiz_storage.get(request.quiz_id)

    if questions is None:
        print("ERROR: Quiz ID not found in storage.")
        print("====================================\n")

        raise HTTPException(
            status_code=404,
            detail=(
                "Quiz not found in backend storage. "
                "Please generate a new quiz and try again."
            )
        )

    total_questions = len(questions)

    if total_questions == 0:
        raise HTTPException(
            status_code=500,
            detail="Generated quiz contains no questions."
        )

    # Validate submitted question indexes.
    invalid_indexes = [
        index
        for index in request.answers
        if index < 0 or index >= total_questions
    ]

    if invalid_indexes:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid question indexes: {invalid_indexes}"
        )

    # Ensure all questions have been answered.
    expected_indexes = set(range(total_questions))
    submitted_indexes = set(request.answers.keys())

    if submitted_indexes != expected_indexes:
        raise HTTPException(
            status_code=400,
            detail="Please answer all questions before submitting."
        )

    results = []
    score = 0

    # Evaluate answers.
    for index, question in enumerate(questions):

        selected_answer = request.answers[index]
        correct_answer = question["correct_answer"]

        is_correct = selected_answer == correct_answer

        if is_correct:
            score += 1

        results.append(
            QuestionResult(
                question=question["question"],
                selected_answer=selected_answer,
                correct_answer=correct_answer,
                is_correct=is_correct,
                explanation=question["explanation"]
            )
        )

    # Calculate percentage.
    percentage = (score / total_questions) * 100

    print("Quiz submitted successfully.")
    print("Score:", score)
    print("Total Questions:", total_questions)
    print("Percentage:", round(percentage, 2))
    print("Quiz retained in storage for retry.")
    print("====================================\n")

    # IMPORTANT:
    # Do NOT delete quiz_storage[request.quiz_id].
    # Reset Quiz must allow users to submit the same questions again.

    return QuizResultResponse(
        score=score,
        total_questions=total_questions,
        percentage=round(percentage, 2),
        results=results
    )

