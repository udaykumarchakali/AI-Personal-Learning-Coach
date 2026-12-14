from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.services.pdf_service import generate_pdf

router = APIRouter()


class PDFRequest(BaseModel):
    learning_plan: str
    career_goal: str
    duration: int = Field(ge=1, le=365)
    experience: str


@router.post("/generate-pdf")
def create_pdf(request: PDFRequest):

    try:
        pdf_buffer = generate_pdf(
            markdown_content=request.learning_plan,
            career_goal=request.career_goal,
            duration=request.duration,
            experience=request.experience,
        )

        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={
                "Content-Disposition": (
                    "attachment; filename=learning_roadmap.pdf"
                )
            },
        )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"PDF generation failed: {str(e)}",
        )