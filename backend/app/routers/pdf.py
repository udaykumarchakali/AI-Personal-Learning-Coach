
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.services.pdf_service import generate_pdf

router = APIRouter()


# ==========================================
# 1. PDF REQUEST MODEL
# ==========================================

class PDFRequest(BaseModel):

    learning_plan: str = Field(
        min_length=1,
        description="Generated Markdown learning roadmap",
    )

    career_goal: str = Field(
        min_length=1,
    )

    duration: int = Field(
        ge=1,
        le=365,
    )

    experience: str = Field(
        min_length=1,
    )


# ==========================================
# 2. GENERATE PDF ENDPOINT
# ==========================================

@router.post("/generate-pdf")
def create_pdf(request: PDFRequest):

    try:

        # Generate PDF using ReportLab
        pdf_buffer = generate_pdf(
            markdown_content=request.learning_plan,
            career_goal=request.career_goal,
            duration=request.duration,
            experience=request.experience,
        )

        # Return downloadable PDF
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={
                "Content-Disposition": (
                    "attachment; filename=learning_roadmap.pdf"
                )
            },
        )

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"PDF generation failed: {str(error)}",
        )
