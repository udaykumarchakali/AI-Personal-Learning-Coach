from app.services.ai_service import generate_learning_plan

result = generate_learning_plan(
    career_goal="Python Full Stack Developer",
    experience="Beginner",
    skills="Python, HTML, CSS",
    duration=3
)

print(result)