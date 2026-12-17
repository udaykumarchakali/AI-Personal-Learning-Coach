
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.assistant_service import get_assistant_response


router = APIRouter(tags=["AI Learning Assistant"])


# Request models
class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1)


class AssistantRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    conversation_history: list[ChatMessage] = Field(default_factory=list)
    learning_context: str = ""


# Response model
class AssistantResponse(BaseModel):
    answer: str


# POST /ask-assistant
@router.post("/ask-assistant", response_model=AssistantResponse)
def ask_assistant(request: AssistantRequest):

    question = request.question.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty."
        )

    try:
        # Convert Pydantic messages into dictionaries
        history = [
            message.model_dump()
            for message in request.conversation_history
        ]

        # Generate AI answer
        answer = get_assistant_response(
            question=question,
            conversation_history=history,
            learning_context=request.learning_context
        )

        return AssistantResponse(answer=answer)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        print("Assistant API Error:", error)
        raise HTTPException(
            status_code=500,
            detail="Unable to generate an AI response. Please try again."
        )
