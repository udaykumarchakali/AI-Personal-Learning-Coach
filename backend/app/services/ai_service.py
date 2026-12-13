
from langchain_ollama import ChatOllama
from time import perf_counter


# Connect to Ollama model
llm = ChatOllama(
    model="deepseek-r1:1.5b",
    temperature=0.3,
    num_predict=3000,
    keep_alive="10m"
)


def generate_learning_plan(career_goal, experience, skills, duration):

    start_time = perf_counter()

    # Create the AI prompt
    prompt = f"""
You are an expert AI learning coach, technical mentor,
and career roadmap designer.

Your task is to create a high-quality, personalized learning
roadmap based on the user's career goal, experience level,
existing skills, and learning duration.

================ USER DETAILS ================

Career Goal: {career_goal}
Experience Level: {experience}
Current Skills: {skills}
Learning Duration: {duration} days

================ CORE INSTRUCTIONS ================

1. Generate exactly {duration} learning days.
2. Carefully follow the user's career goal.
3. Consider the user's existing skills and experience.
4. Avoid wasting time teaching skills the user already knows.
5. Start with missing fundamentals and gradually move
   towards intermediate and advanced concepts.
6. Follow a logical learning sequence.
7. Teach prerequisite concepts before advanced topics.
8. Include only technologies relevant to the career goal.
9. Introduce new concepts on each day.
10. Do not repeat topics, explanations, or exercises.
11. Give every day a meaningful and unique title.
12. Never use generic titles like "Topic Name".
13. Include at least 2 practical exercises every day.
14. Make exercises progressively more challenging.
15. Include practical coding exercises wherever relevant.
16. Balance theory and hands-on practice.
17. Keep the roadmap realistic for the given duration.
18. Include exactly one final integrated mini-project.
19. The final project must combine skills learned
    throughout the roadmap.
20. Explain the expected learning outcomes clearly.
21. Use simple English and beginner-friendly explanations.
22. Complete every section without unfinished sentences.

================ CAREER-SPECIFIC GUIDANCE ================

For software development careers, consider relevant topics
such as:

- Programming fundamentals
- Frontend development
- Backend development
- REST APIs
- Database concepts
- Authentication
- Testing and debugging
- Full-stack integration

Select only the topics that match the user's career goal.
Do not force every topic into every roadmap.

================ OUTPUT FORMAT ================

# Personalized Learning Roadmap

## 1. Career Goal Overview

Explain the user's career goal and what they will learn.

## 2. Day-wise Learning Roadmap

Generate exactly {duration} days.

For each day, follow this structure:

### Day 1: Meaningful Topic Title

**Topics to Learn:**
- Topic 1
- Topic 2
- Topic 3

**Short Explanation:**

Explain the topics in simple English.
Explain why these concepts are important.

**Practical Exercises:**
- Exercise 1
- Exercise 2
- Exercise 3

Continue this structure until exactly {duration} days.

Each day must introduce new concepts and build upon
the knowledge from previous days.

## 3. Final Mini Project

**Project Name:**

Provide a meaningful project name.

**Description:**

Explain what the project does.

**Technologies Used:**
- Technology 1
- Technology 2
- Technology 3

**Features:**
- Feature 1
- Feature 2
- Feature 3

**Expected Result:**

Explain what the user will build.

## 4. Expected Learning Outcomes

List the important technical skills and knowledge
the user will gain after completing the roadmap.

================ FINAL VALIDATION ================

Before returning the answer, verify:

1. Exactly {duration} learning days are included.
2. Every day has a unique and meaningful title.
3. Topics follow a logical learning sequence.
4. No topics or exercises are unnecessarily repeated.
5. Every day includes practical exercises.
6. All topics match the user's career goal.
7. Exactly one final integrated mini-project is included.
8. Expected learning outcomes match the roadmap.
9. The response is complete Markdown.

Return only the completed Markdown learning roadmap.
"""

    prompt_time = perf_counter()

    # Generate AI learning plan
    response = llm.invoke(prompt)

    generation_time = perf_counter()

    # Calculate execution time
    print(
        "Prompt preparation time:",
        round(prompt_time - start_time, 2),
        "seconds"
    )

    print(
        "AI generation time:",
        round(generation_time - prompt_time, 2),
        "seconds"
    )

    print(
        "Total execution time:",
        round(generation_time - start_time, 2),
        "seconds"
    )

    # Return generated Markdown content
    return response.content
