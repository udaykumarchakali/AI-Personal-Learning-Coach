
from io import BytesIO
from xml.sax.saxutils import escape
import re

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    PageBreak,
)

 
# MARKDOWN CONVERSION 
def convert_markdown_to_reportlab(text: str) -> str:
    """
    Convert basic Markdown formatting into ReportLab markup.
    """

    text = escape(text)

    # Convert **bold** into actual bold text
    text = re.sub(
        r"\*\*(.+?)\*\*",
        r"<b>\1</b>",
        text
    )

    # Convert *italic* into actual italic text
    text = re.sub(
        r"(?<!\*)\*([^*]+)\*(?!\*)",
        r"<i>\1</i>",
        text
    )

    # Convert inline code into monospace text
    text = re.sub(
        r"`([^`]+)`",
        r'<font name="Courier">\1</font>',
        text
    )

    return text
 
# HEADER AND FOOTER 
def add_page_header_footer(canvas, document):

    canvas.saveState()

    page_number = canvas.getPageNumber()

    # Title page background
    if page_number == 1:
        canvas.setFillColor(colors.HexColor("#EAF2F8"))

        canvas.rect(
            0,
            0,
            A4[0],
            A4[1],
            fill=1,
            stroke=0,
        )

    # Header
    canvas.setFont("Helvetica-Bold", 9)
    canvas.setFillColor(colors.HexColor("#17365D"))

    canvas.drawString(
        55,
        A4[1] - 35,
        "AI Personal Learning & Career Coach"
    )

    # Header line
    canvas.setStrokeColor(colors.HexColor("#D5DDE5"))

    canvas.line(
        55,
        A4[1] - 42,
        A4[0] - 55,
        A4[1] - 42
    )

    # Footer line
    canvas.line(
        55,
        40,
        A4[0] - 55,
        40
    )

    # Footer text
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(colors.HexColor("#555555"))

    canvas.drawString(
        55,
        27,
        "Personalized Learning Roadmap"
    )

    canvas.drawRightString(
        A4[0] - 55,
        27,
        f"Page {page_number}"
    )

    canvas.restoreState()

 
# PDF GENERATION
 

def generate_pdf(
    markdown_content: str,
    career_goal: str,
    duration: int,
    experience: str,
):

    if not markdown_content or not markdown_content.strip():
        raise ValueError("Learning plan content is empty.")

    buffer = BytesIO()

    # PDF document configuration
    document = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=55,
        leftMargin=55,
        topMargin=65,
        bottomMargin=60,
        title="Personalized Learning Roadmap",
        author="AI Personal Learning & Career Coach",
    )

    styles = getSampleStyleSheet()
 
    # PROFESSIONAL COLOR THEME 

    dark_blue = colors.HexColor("#17365D")
    medium_blue = colors.HexColor("#2874A6")
    grey = colors.HexColor("#555555")
    dark_grey = colors.HexColor("#333333")
 
    # PDF TEXT STYLES
 

    # Main title
    title_style = ParagraphStyle(
        "CustomTitle",
        parent=styles["Title"],
        fontName="Helvetica-Bold",
        fontSize=25,
        leading=32,
        textColor=dark_blue,
        alignment=TA_CENTER,
        spaceAfter=20,
    )

    # Subtitle
    subtitle_style = ParagraphStyle(
        "Subtitle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=11,
        leading=17,
        textColor=grey,
        alignment=TA_CENTER,
    )

    # Title page information heading
    info_heading_style = ParagraphStyle(
        "InfoHeading",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=13,
        leading=18,
        textColor=dark_blue,
        spaceAfter=10,
    )

    # Title page information
    info_style = ParagraphStyle(
        "Info",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=11,
        leading=18,
        textColor=colors.black,
    )

    # Main roadmap heading (##)
    heading_style = ParagraphStyle(
        "RoadmapHeading",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=16,
        leading=22,
        textColor=dark_blue,
        spaceBefore=18,
        spaceAfter=12,
        keepWithNext=True,
    )

    # Subheading (###)
    subheading_style = ParagraphStyle(
        "RoadmapSubheading",
        parent=styles["Heading3"],
        fontName="Helvetica-Bold",
        fontSize=12,
        leading=17,
        textColor=medium_blue,
        spaceBefore=12,
        spaceAfter=8,
        keepWithNext=True,
    )

    # Normal paragraph
    normal_style = ParagraphStyle(
        "RoadmapBody",
        parent=styles["BodyText"],
        fontName="Helvetica",
        fontSize=10,
        leading=16,
        textColor=dark_grey,
        alignment=TA_LEFT,
        spaceBefore=3,
        spaceAfter=9,
        allowWidows=0,
        allowOrphans=0,
        keepTogether=True,
    )

    # Bullet points
    bullet_style = ParagraphStyle(
        "RoadmapBullet",
        parent=normal_style,
        leftIndent=20,
        firstLineIndent=-12,
        spaceBefore=2,
        spaceAfter=7,
        keepTogether=True,
    )

 
    # BUILD PDF CONTENT
     

    story = []

    # PAGE 1: PROFESSIONAL TITLE PAGE

    story.append(Spacer(1, 1.1 * inch))

    story.append(
        Paragraph(
            "AI PERSONAL LEARNING &amp; CAREER COACH",
            subtitle_style,
        )
    )

    story.append(Spacer(1, 0.35 * inch))

    story.append(
        Paragraph(
            "Personalized Learning Roadmap",
            title_style,
        )
    )

    story.append(
        Paragraph(
            "Your step-by-step guide to achieving your career goal",
            subtitle_style,
        )
    )

    story.append(Spacer(1, 0.7 * inch))

    story.append(
        Paragraph(
            "YOUR LEARNING DETAILS",
            info_heading_style,
        )
    )

    details = [
        f"<b>Career Goal:</b> {escape(career_goal)}",
        f"<b>Duration:</b> {duration} days",
        f"<b>Experience Level:</b> {escape(experience)}",
    ]

    for detail in details:
        story.append(
            Paragraph(detail, info_style)
        )

        story.append(Spacer(1, 10))

    story.append(Spacer(1, 0.8 * inch))

    story.append(
        Paragraph(
            "Generated by AI Personal Learning &amp; Career Coach",
            subtitle_style,
        )
    )

    # Start learning roadmap on a new page
    story.append(PageBreak())

    
    # PAGE 2 ONWARDS: LEARNING PLAN
 

    lines = markdown_content.split("\n")

    for line in lines:

        line = line.strip()

        if not line:
            story.append(Spacer(1, 6))
            continue

        # Main heading (#)
        if line.startswith("# "):

            text = convert_markdown_to_reportlab(line[2:])

            story.append(
                Paragraph(text, title_style)
            )

        # Section heading (##)
        elif line.startswith("## "):

            text = convert_markdown_to_reportlab(line[3:])

            story.append(
                Paragraph(text, heading_style)
            )

        # Subheading (###)
        elif line.startswith("### "):

            text = convert_markdown_to_reportlab(line[4:])

            story.append(
                Paragraph(text, subheading_style)
            )

        # Bullet points
        elif line.startswith("- ") or line.startswith("* "):

            text = convert_markdown_to_reportlab(line[2:])

            story.append(
                Paragraph(
                    f"&bull; {text}",
                    bullet_style,
                )
            )

        # Normal paragraph
        else:

            text = convert_markdown_to_reportlab(line)

            story.append(
                Paragraph(
                    text,
                    normal_style,
                )
            )

   
    # GENERATE FINAL PDF
 

    document.build(
        story,
        onFirstPage=add_page_header_footer,
        onLaterPages=add_page_header_footer,
    )

    buffer.seek(0)

    return buffer
