
from langchain_ollama import ChatOllama

# Connect to Ollama model
llm = ChatOllama(
    model="deepseek-r1:1.5b",
    temperature=0.3
)

def generate_learning_plan(career_goal, experience, skills, duration):

    prompt = f"""
    You are an expert AI learning coach.

    Create a personalized learning plan.

    Career Goal: {career_goal}
    Experience Level: {experience}
    Current Skills: {skills}
    Duration: {duration} days

    Include:
    1. Learning roadmap
    2. Daily topics
    3. Practical exercises
    4. Weekly projects
    5. Expected learning outcomes

    Use simple English.
    """

    response = llm.invoke(prompt)

    return response.content
