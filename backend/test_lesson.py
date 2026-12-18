
from app.services.lesson_service import generate_daily_lesson


# Test 1: Python Variables
lesson = generate_daily_lesson(
    career_goal="Python Full Stack Developer",
    day=1,
    topic="Python Variables",
    learning_context="Learn Python fundamentals first."
)

print("\n========== GENERATED LESSON ==========\n")
print(lesson)
