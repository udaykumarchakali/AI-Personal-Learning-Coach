
from app.services.markdown_service import prepare_markdown


sample_content = """
# Personalized Learning Roadmap


## Day 1: Python Basics



- Variables
- Data Types
- Operators


"""

result = prepare_markdown(sample_content)

print(result)
