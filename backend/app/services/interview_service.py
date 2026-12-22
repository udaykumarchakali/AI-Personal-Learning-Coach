
import json
import math
import re

from json_repair import loads as repair_json_loads
from langchain_ollama import ChatOllama


# ==========================================
# OLLAMA CONFIGURATION
# ==========================================

# Generate interview questions using Qwen
question_llm = ChatOllama(
    model="qwen2.5:3b",
    temperature=0.2,
    num_predict=4000,
    keep_alive="10m",
    format="json"
)

# Evaluate interview answers using DeepSeek
evaluation_llm = ChatOllama(
    model="deepseek-r1:1.5b",
    temperature=0.1,
    num_predict=2500,
    keep_alive="10m",
    format="json"
)


# ==========================================
# PARSE AI JSON RESPONSE
# ==========================================

def parse_json_response(response):

    content = response.content

    if isinstance(content, list):
        content = "".join(
            item if isinstance(item, str)
            else item.get("text", "")
            for item in content
            if isinstance(item, (str, dict))
        )

    if not isinstance(content, str) or not content.strip():
        raise ValueError("AI returned an empty response.")

    content = content.strip()

    content = re.sub(
        r"^```(?:json)?\s*",
        "",
        content,
        flags=re.IGNORECASE
    )

    content = re.sub(r"\s*```$", "", content)

    try:
        result = json.loads(content)

    except json.JSONDecodeError:
        result = repair_json_loads(content)

    if not isinstance(result, dict):
        raise ValueError("AI response must be a JSON object.")

    return result


# ==========================================
# GENERATE INTERVIEW QUESTIONS
# ==========================================

def generate_interview_questions(
    career_goal: str,
    topic: str,
    experience: str,
    number_of_questions: int
):

    if not 1 <= number_of_questions <= 20:
        raise ValueError(
            "Number of questions must be between 1 and 20."
        )

    last_error = None

    for attempt in range(3):

        prompt = f"""
You are an expert technical interviewer.

Generate exactly {number_of_questions} unique technical
interview questions.

Career Goal: {career_goal}
Topic: {topic}
Experience Level: {experience}

IMPORTANT RULES:

1. Generate exactly {number_of_questions} questions.
2. Every question must be different.
3. Questions must relate to the given topic.
4. Match the requested experience level.
5. Use simple English.
6. Do not provide answers.
7. Do not include explanations.
8. Return valid JSON only.

Required JSON structure:

{{
    "questions": [
        {{
            "question_id": 1,
            "question": "What is React?"
        }},
        {{
            "question_id": 2,
            "question": "What are React components?"
        }}
    ]
}}

The questions array must contain exactly
{number_of_questions} question objects.
"""

        try:

            print(
                f"Generating interview questions: "
                f"attempt {attempt + 1}/3"
            )

            response = question_llm.invoke(prompt)

            result = parse_json_response(response)

            questions = result.get("questions")

            if not isinstance(questions, list):
                raise ValueError(
                    "AI did not return a valid question list."
                )

            formatted_questions = []
            seen_questions = set()

            for item in questions:

                if not isinstance(item, dict):
                    continue

                question = item.get("question")

                if not isinstance(question, str):
                    continue

                question = question.strip()

                if not question or len(question) > 500:
                    continue

                normalized = " ".join(
                    question.casefold().split()
                )

                if normalized in seen_questions:
                    continue

                seen_questions.add(normalized)

                formatted_questions.append({
                    "question_id": len(formatted_questions) + 1,
                    "question": question
                })

            print(
                f"Valid questions received: "
                f"{len(formatted_questions)}/{number_of_questions}"
            )

            if len(formatted_questions) == number_of_questions:

                print("Interview questions generated successfully.")

                return formatted_questions

            last_error = (
                f"Expected {number_of_questions} questions, "
                f"but received {len(formatted_questions)}."
            )

        except (ValueError, TypeError) as error:

            last_error = str(error)

            print(
                f"Generation attempt {attempt + 1} failed: "
                f"{last_error}"
            )

    raise ValueError(
        f"AI could not generate exactly {number_of_questions} "
        f"valid questions after 3 attempts. "
        f"Last error: {last_error}"
    )


# ==========================================
# EVALUATE ONE INTERVIEW ANSWER
# ==========================================

def evaluate_interview_answer(
    career_goal: str,
    topic: str,
    question: str,
    answer: str
):

    if not isinstance(answer, str) or not answer.strip():
        raise ValueError("Candidate answer cannot be empty.")

    prompt = f"""
You are an experienced technical interviewer.

Evaluate the candidate's answer.

Career Goal: {career_goal}
Topic: {topic}

Question:
{question}

Candidate Answer:
{answer}

EVALUATION RULES:

1. Check technical accuracy.
2. Check whether the answer addresses the question.
3. Identify correct points.
4. Identify missing or incorrect points.
5. Give a fair score from 0 to 10.
6. Give 0 for a completely irrelevant answer.
7. Do not give high scores for incorrect information.
8. Use simple English.
9. Be beginner-friendly.
10. Provide a technically correct suggested answer.
11. Strengths must be within 30 words.
12. Improvements must be within 40 words.
13. Suggested answer must be within 100 words.
14. Do not invent technical information.

Return exactly one valid JSON object.

The score must be a number between 0 and 10.
All feedback fields must be non-empty strings.

Required JSON structure:

{{
    "score": 8,
    "strengths": "You explained the main concept correctly.",
    "improvements": "Add a practical example.",
    "suggested_answer": "React is a JavaScript library for building user interfaces."
}}
"""

    last_error = None

    for attempt in range(2):

        try:

            print(
                f"Evaluating answer: attempt {attempt + 1}/2"
            )

            response = evaluation_llm.invoke(prompt)

            result = parse_json_response(response)

            # Validate score
            score = result.get("score")

            if isinstance(score, bool):
                raise ValueError("Invalid AI score.")

            if isinstance(score, str):
                score = float(score.strip())

            if not isinstance(score, (int, float)):
                raise ValueError("Invalid AI score.")

            if not math.isfinite(score) or not 0 <= score <= 10:
                raise ValueError(
                    "AI score must be between 0 and 10."
                )

            # Validate feedback
            feedback = {}

            limits = {
                "strengths": 500,
                "improvements": 600,
                "suggested_answer": 1500
            }

            for field, max_length in limits.items():

                value = result.get(field)

                if (
                    not isinstance(value, str)
                    or not value.strip()
                    or len(value) > max_length
                ):
                    raise ValueError(
                        f"AI returned an invalid {field} field."
                    )

                feedback[field] = value.strip()

            return {
                "score": round(float(score), 1),
                "strengths": feedback["strengths"],
                "improvements": feedback["improvements"],
                "suggested_answer": feedback["suggested_answer"]
            }

        except (ValueError, TypeError) as error:

            last_error = error

            print(
                f"Evaluation attempt {attempt + 1} failed: "
                f"{error}"
            )

    raise ValueError(
        f"AI evaluation failed after retry: {last_error}"
    )


# ==========================================
# EVALUATE ALL INTERVIEW ANSWERS
# ==========================================

def evaluate_interview(
    career_goal: str,
    topic: str,
    interview_questions: list,
    answers: dict
):

    if not isinstance(interview_questions, list):
        raise ValueError("Invalid interview questions.")

    if not interview_questions:
        raise ValueError("No interview questions available.")

    if not isinstance(answers, dict):
        raise ValueError("Invalid interview answers.")

    results = []

    for question_item in interview_questions:

        question_id = question_item.get("question_id")
        question = question_item.get("question")

        if question_id is None or not isinstance(question, str):
            raise ValueError("Invalid question data.")

        answer = answers.get(question_id)

        if not isinstance(answer, str) or not answer.strip():
            raise ValueError(
                f"Answer missing for question {question_id}."
            )

        print(f"Evaluating question {question_id}...")

        evaluation = evaluate_interview_answer(
            career_goal=career_goal,
            topic=topic,
            question=question,
            answer=answer.strip()
        )

        results.append({
            "question_id": question_id,
            "question": question,
            "selected_answer": answer.strip(),
            "score": evaluation["score"],
            "strengths": evaluation["strengths"],
            "improvements": evaluation["improvements"],
            "suggested_answer": evaluation["suggested_answer"]
        })

    total_questions = len(results)

    total_score = sum(
        item["score"] for item in results
    )

    average_score = round(
        total_score / total_questions,
        1
    )

    percentage = round(
        (average_score / 10) * 100,
        1
    )

    return {
        "score": average_score,
        "total_questions": total_questions,
        "percentage": percentage,
        "results": results
    }
