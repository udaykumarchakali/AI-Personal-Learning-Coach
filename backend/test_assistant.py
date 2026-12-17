
from app.services.assistant_service import get_assistant_response


history = []

question1 = "What is Python?"

answer1 = get_assistant_response(question1, history)

print("\nAI:", answer1)

history.append({
    "role": "user",
    "content": question1
})

history.append({
    "role": "assistant",
    "content": answer1
})

question2 = "Give me a simple example."

answer2 = get_assistant_response(question2, history)

print("\nAI:", answer2)
