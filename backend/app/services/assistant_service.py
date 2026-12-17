
from langchain_ollama import ChatOllama
from langchain_core.messages import (
    SystemMessage,
    HumanMessage,
    AIMessage,
)


# ==========================================
# 1. Connect to Ollama
# ==========================================

llm = ChatOllama(
    model="qwen2.5:3b",
    base_url="http://127.0.0.1:11435",
    temperature=0.3,
    num_predict=500,
    keep_alive="10m",
)


# ==========================================
# 2. AI Learning Assistant
# ==========================================

def get_assistant_response(
    question: str,
    conversation_history: list[dict] | None = None,
    learning_context: str = "",
) -> str:

    # Validate question
    if not question or not question.strip():
        raise ValueError("Question cannot be empty.")

    # System instructions
    messages = [
        SystemMessage(
            content=f"""
You are an experienced AI Learning Assistant.

Your job is to help beginner students learn programming.

Instructions:
1. Explain concepts using simple English.
2. Give step-by-step explanations.
3. Provide practical code examples when useful.
4. Give small exercises to help the student practice.
5. Answer follow-up questions using conversation history.
6. Stay focused on programming and the student's learning goals.
7. Do not invent information about the student's progress.
8. Keep answers clear and easy to understand.

Student's Learning Roadmap Context:
{learning_context if learning_context else "No learning roadmap provided yet."}
"""
        )
    ]

    # ==========================================
    # 3. Add Previous Conversation
    # ==========================================

    if conversation_history:

        for item in conversation_history:

            role = item.get("role")
            content = item.get("content", "")

            if not isinstance(content, str):
                continue

            content = content.strip()

            if not content:
                continue

            if role == "user":
                messages.append(
                    HumanMessage(content=content)
                )

            elif role == "assistant":
                messages.append(
                    AIMessage(content=content)
                )

    # ==========================================
    # 4. Add Current Question
    # ==========================================

    messages.append(
        HumanMessage(content=question.strip())
    )

    # ==========================================
    # 5. Generate AI Response
    # ==========================================

    try:
        response = llm.invoke(messages)

        answer = response.content

        # Handle string response
        if isinstance(answer, str):
            answer = answer.strip()

        # Handle list response
        elif isinstance(answer, list):
            answer_parts = []

            for item in answer:
                if isinstance(item, dict):
                    text = item.get("text", "")
                    if text:
                        answer_parts.append(text)

                elif isinstance(item, str):
                    answer_parts.append(item)

            answer = "\n".join(answer_parts).strip()

        else:
            answer = ""

        # Validate AI response
        if not answer:
            raise ValueError("AI returned an empty response.")

        return answer

    except ValueError:
        raise

    except Exception as error:
        print("AI Assistant Error:", error)
        raise RuntimeError(
            "Unable to generate an AI response. Please try again."
        ) from error
