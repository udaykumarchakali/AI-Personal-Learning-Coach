
from app.services.quiz_service import generate_quiz

try:
    questions = generate_quiz(
        career_goal="Python Full Stack Developer",
        topic="HTML Fundamentals",
        number_of_questions=5
    )

    print("\nQUIZ GENERATED SUCCESSFULLY\n")

    for index, question in enumerate(questions, start=1):
        print(f"\nQuestion {index}: {question['question']}")

        for key, option in question["options"].items():
            print(f"{key}. {option}")

        print("Correct Answer:", question["correct_answer"])
        print("Explanation:", question["explanation"])

except Exception as error:
    print("Quiz Generation Failed:", error)
