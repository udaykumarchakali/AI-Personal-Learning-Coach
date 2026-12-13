
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from app.services.pdf_service import generate_pdf

router = APIRouter()


class PDFRequest(BaseModel):
    learning_plan: str


@router.post("/generate-pdf")
def create_pdf(request: PDFRequest):

    try:
        pdf_buffer = generate_pdf(request.learning_plan)

        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={
                "Content-Disposition": "attachment; filename=learning_roadmap.pdf"
            }
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"PDF generation failed: {str(e)}"
        )
