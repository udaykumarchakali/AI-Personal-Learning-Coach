
import json

from langchain_ollama import ChatOllama
from langchain_core.messages import SystemMessage, HumanMessage


# ==========================================
# OLLAMA MODEL CONFIGURATION
# ==========================================

llm = ChatOllama(
    model="qwen2.5:3b",
    temperature=0.5,
    num_predict=4000,
    keep_alive="10m",
    format="json"
)


# ==========================================
# JSON RESPONSE PARSER
# ==========================================

def parse_quiz_response(content):

    if content is None:
        raise ValueError("Ollama returned an empty response.")

    if isinstance(content, str):
        text = content.strip()

    elif isinstance(content, list):

        text_parts = []

        for block in content:

            if isinstance(block, str):
                text_parts.append(block)

            elif isinstance(block, dict) and "text" in block:
                text_parts.append(str(block["text"]))

        text = "\n".join(text_parts).strip()

    else:
        raise ValueError(
            f"Unexpected response type: {type(content).__name__}"
        )

    if not text:
        raise ValueError("Ollama returned an empty response.")

    text = text.lstrip("\ufeff").strip()

    # Remove Markdown code fences if present
    if text.startswith("```"):

        lines = text.splitlines()

        if lines and lines[0].startswith("```"):
            lines = lines[1:]

        if lines and lines[-1].strip() == "```":
            lines = lines[:-1]

        text = "\n".join(lines).strip()

    # Extract JSON object
    start = text.find("{")
    end = text.rfind("}")

    if start == -1 or end == -1 or end < start:
        raise ValueError(
            f"No JSON object found. AI response: {text[:1000]!r}"
        )

    json_text = text[start:end + 1]

    try:
        return json.loads(json_text)

    except json.JSONDecodeError as error:
        raise ValueError(
            f"Invalid JSON response: {error}. "
            f"Response: {json_text[:1000]!r}"
        ) from error


# ==========================================
# QUIZ VALIDATION
# ==========================================

def validate_quiz(quiz_data, number_of_questions):

    if not isinstance(quiz_data, dict):
        raise ValueError("Invalid quiz format.")

    questions = quiz_data.get("questions")

    if not isinstance(questions, list):
        raise ValueError("Questions must be a list.")

    if len(questions) != number_of_questions:
        raise ValueError(
            f"Expected {number_of_questions} questions, "
            f"but received {len(questions)}."
        )

    expected_options = {"A", "B", "C", "D"}

    seen_questions = set()

    for index, question in enumerate(questions):

        question_number = index + 1

        if not isinstance(question, dict):
            raise ValueError(
                f"Question {question_number} has an invalid format."
            )

        question_text = question.get("question")
        options = question.get("options")
        correct_answer = question.get("correct_answer")
        explanation = question.get("explanation")

        # Validate question text
        if not isinstance(question_text, str) or not question_text.strip():
            raise ValueError(
                f"Question {question_number} has invalid question text."
            )

        normalized_question = question_text.strip().casefold()

        if normalized_question in seen_questions:
            raise ValueError(
                f"Duplicate question found: {question_text}"
            )

        seen_questions.add(normalized_question)

        # Validate options
        if not isinstance(options, dict):
            raise ValueError(
                f"Question {question_number} has invalid options."
            )

        if set(options.keys()) != expected_options:
            raise ValueError(
                f"Question {question_number} must have "
                "exactly A, B, C and D options."
            )

        if not all(
            isinstance(value, str) and value.strip()
            for value in options.values()
        ):
            raise ValueError(
                f"Question {question_number} has empty or invalid options."
            )

        # Detect duplicate options
        normalized_options = {
            key: value.strip().casefold()
            for key, value in options.items()
        }

        option_items = list(normalized_options.items())
        duplicates = []

        for i in range(len(option_items)):

            for j in range(i + 1, len(option_items)):

                key1, value1 = option_items[i]
                key2, value2 = option_items[j]

                if value1 == value2:
                    duplicates.append(
                        f"{key1} and {key2}: {options[key1]!r}"
                    )

        if duplicates:
            raise ValueError(
                f"Duplicate options in question {question_number}. "
                f"Question: {question_text}. "
                f"Duplicates: {'; '.join(duplicates)}"
            )

        # Validate correct answer
        if (
            not isinstance(correct_answer, str)
            or correct_answer not in expected_options
        ):
            raise ValueError(
                f"Question {question_number} has an invalid correct answer."
            )

        # Validate explanation
        if not isinstance(explanation, str) or not explanation.strip():
            raise ValueError(
                f"Question {question_number} has an invalid explanation."
            )

    return questions


# ==========================================
# GENERATE QUIZ
# ==========================================

def generate_quiz(
    career_goal: str,
    topic: str,
    number_of_questions: int = 5
) -> list:

    # Input validation

    if not isinstance(career_goal, str) or not career_goal.strip():
        raise ValueError("Career goal cannot be empty.")

    if not isinstance(topic, str) or not topic.strip():
        raise ValueError("Quiz topic cannot be empty.")

    if (
        not isinstance(number_of_questions, int)
        or isinstance(number_of_questions, bool)
    ):
        raise ValueError("Number of questions must be an integer.")

    if not 1 <= number_of_questions <= 20:
        raise ValueError("Number of questions must be between 1 and 20.")

    system_prompt = """
You are an expert Python technical quiz creator.

Generate beginner-friendly multiple-choice questions.

STRICT RULES:

1. Generate exactly the requested number of questions.
2. Every question must have exactly four options: A, B, C, D.
3. Only ONE option must be correct.
4. The other three options must be incorrect.
5. All four options must contain different text.
6. Never repeat an option.
7. Never create two options with the same meaning.
8. Do not copy the correct answer into another option.
9. Use technically correct Python syntax.
10. Check the actual behavior of every code option.
11. Questions must belong to the requested topic.
12. Include a clear explanation for each correct answer.

IMPORTANT OPTION CHECK:

Before returning each question:
- Compare option A with B, C and D.
- Compare option B with C and D.
- Compare option C with D.
- If any two options are identical, replace one.
- Make sure only one option is correct.

Return ONLY valid JSON.

Required structure:

{
    "questions": [
        {
            "question": "Question text",
            "options": {
                "A": "Option A",
                "B": "Option B",
                "C": "Option C",
                "D": "Option D"
            },
            "correct_answer": "A",
            "explanation": "Explanation"
        }
    ]
}
"""

    human_prompt = f"""
Career Goal: {career_goal}

Topic: {topic}

Number of Questions: {number_of_questions}

Generate exactly {number_of_questions} unique questions
about {topic}.

Every question must contain four different options.
Exactly one option must be correct.

Return only JSON.
"""

    last_error = None

    # Allow three attempts

    for attempt in range(3):

        try:

            print(
                f"\n========== QUIZ ATTEMPT {attempt + 1} =========="
            )

            messages = [
                SystemMessage(content=system_prompt),
                HumanMessage(content=human_prompt)
            ]

            # Give the model exact feedback after a failed attempt

            if last_error:

                retry_prompt = f"""
Your previous quiz failed backend validation.

The exact validation error was:

{last_error}

IMPORTANT:
- Read the error carefully.
- Do not repeat the duplicated options.
- Generate a completely fresh quiz.
- Replace every duplicated option with a different,
  technically incorrect answer.
- Do not reuse the same duplicated text.
- Ensure all four options are unique.
- Ensure exactly one option is correct.
- Generate exactly {number_of_questions} questions.
- Follow the original topic: {topic}.

Check every question before returning the JSON.

Return only valid JSON.
"""

                messages.append(
                    HumanMessage(content=retry_prompt)
                )

            # Generate quiz

            response = llm.invoke(messages)

            content = response.content

            print("\n========== AI RAW RESPONSE ==========")
            print(repr(content))
            print("=====================================")

            # Parse JSON

            quiz_data = parse_quiz_response(content)

            # Validate quiz

            questions = validate_quiz(
                quiz_data,
                number_of_questions
            )

            print("\n========== QUIZ SUCCESS ==========")
            print("Total questions:", len(questions))
            print("Validation successful.")
            print("==================================")

            return questions

        except ValueError as error:

            last_error = str(error)

            print("\nQuiz Validation Failed:")
            print(last_error)

            if attempt < 2:
                print("\nGenerating a fresh quiz...")

        except Exception as error:

            print("\nUnexpected Error:")
            print(repr(error))

            raise ValueError(
                "Quiz generation failed. Check the backend terminal."
            ) from error

    raise ValueError(
        f"Quiz generation failed after 3 attempts. "
        f"Last error: {last_error}"
    )
