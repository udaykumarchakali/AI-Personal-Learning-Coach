
from app.services.pdf_service import generate_pdf

sample_markdown = """
# My Learning Roadmap

## Day 1: Python Basics

- Variables
- Data Types
- Operators

## Day 2: FastAPI

- API Basics
- Routes
- HTTP Methods
"""

pdf_buffer = generate_pdf(sample_markdown)

with open("learning_roadmap.pdf", "wb") as file:
    file.write(pdf_buffer.getvalue())

print("PDF generated successfully!")
