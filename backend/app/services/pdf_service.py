
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer
)
from reportlab.lib.units import inch
from xml.sax.saxutils import escape
from io import BytesIO
import re


def generate_pdf(markdown_content: str):

    if not markdown_content or not markdown_content.strip():
        raise ValueError("Learning plan content is empty.")

    buffer = BytesIO()

    document = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=40,
        leftMargin=40,
        topMargin=50,
        bottomMargin=40
    )

    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        "CustomTitle",
        parent=styles["Title"],
        alignment=TA_CENTER,
        textColor=colors.darkblue,
        spaceAfter=20
    )

    heading_style = styles["Heading2"]
    normal_style = styles["BodyText"]

    story = []

    lines = markdown_content.split("\n")

    for line in lines:

        line = line.strip()

        if not line:
            story.append(Spacer(1, 8))
            continue

        # Main heading
        if line.startswith("# "):
            text = escape(line[2:])
            story.append(Paragraph(text, title_style))

        # Subheading
        elif line.startswith("## ") or line.startswith("### "):
            text = escape(line.lstrip("#").strip())
            story.append(Paragraph(text, heading_style))

        # Bullet points
        elif line.startswith("- ") or line.startswith("* "):
            text = escape(line[2:])
            story.append(
                Paragraph(
                    f"&bull; {text}",
                    normal_style
                )
            )

        # Normal text
        else:
            text = escape(line)
            story.append(Paragraph(text, normal_style))

        story.append(Spacer(1, 5))

    document.build(story)

    buffer.seek(0)

    return buffer
