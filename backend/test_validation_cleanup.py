
from app.services.markdown_service import remove_final_validation

sample_markdown = """
# Learning Roadmap

## Day 1
Learn Python basics.

## Expected Learning Outcomes
Understand Python and React.

## Final Validation
1. Exactly 7 days are included.
2. Day numbers are correct.
3. The final project matches the career goal.
"""

cleaned = remove_final_validation(sample_markdown)

print(cleaned)

assert "Final Validation" not in cleaned
assert "Exactly 7 days" not in cleaned
assert "Day 1" in cleaned
assert "Expected Learning Outcomes" in cleaned

print("All cleanup tests passed!")
