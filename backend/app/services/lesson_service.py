
from langchain_ollama import ChatOllama
from langchain_core.messages import SystemMessage, HumanMessage

 
# Connect to Ollama Model
 

llm = ChatOllama(
    model="qwen2.5:3b",
    temperature=0.3,
    num_predict=1500,
    keep_alive="10m",
)

 
# AI Daily Lesson Generation
 

def generate_daily_lesson(
    career_goal: str,
    day: int,
    topic: str,
    learning_context: str = "",
) -> str:

    # Validate inputs
    if not career_goal or not career_goal.strip():
        raise ValueError("Career goal cannot be empty.")

    if not isinstance(day, int) or day < 1:
        raise ValueError("Day must be a positive integer.")

    if not topic or not topic.strip():
        raise ValueError("Topic cannot be empty.")

    # AI teaching instructions
    messages = [
        SystemMessage(
            content="""
You are an experienced AI programming teacher.

Your job is to create personalized daily lessons
for beginner students.

Instructions:
1. Use simple English.
2. Explain concepts step by step.
3. Provide practical code examples.
4. Explain code line by line.
5. Include hands-on exercises.
6. Keep the lesson focused on the requested topic.
7. Make the lesson suitable for the student's career goal.
8. Avoid unnecessary advanced concepts.

Generate the lesson using this exact structure:

# Day [Number]: [Topic]

## 1. Learning Objectives

## 2. Introduction

## 3. Concept Explanation

## 4. Practical Code Examples

## 5. Step-by-Step Code Explanation

## 6. Hands-on Exercises

## 7. Key Takeaways
"""
        ),

        HumanMessage(
            content=f"""
Generate a personalized daily lesson using these details:

Career Goal: {career_goal}
Day Number: {day}
Topic: {topic}

Learning Roadmap Context:
{learning_context if learning_context else "No roadmap context provided."}

Make the lesson beginner-friendly and practical.
"""
        ),
    ]

    # Generate AI lesson
    try:
        response = llm.invoke(messages)

        lesson = response.content

        # Handle AI response
        if isinstance(lesson, str):
            lesson = lesson.strip()

        elif isinstance(lesson, list):
            lesson_parts = []

            for item in lesson:
                if isinstance(item, dict):
                    text = item.get("text", "")
                    if text:
                        lesson_parts.append(text)

                elif isinstance(item, str):
                    lesson_parts.append(item)

            lesson = "\n".join(lesson_parts).strip()

        else:
            lesson = ""

        # Validate AI response
        if not lesson:
            raise ValueError("AI returned an empty lesson.")

        return lesson

    except ValueError:
        raise

    except Exception as error:
        print("AI Lesson Generation Error:", error)

        raise RuntimeError(
            "Unable to generate the daily lesson. Please try again."
        ) from error
