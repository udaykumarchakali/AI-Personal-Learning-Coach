
import re
from difflib import SequenceMatcher
from time import perf_counter

from langchain_ollama import ChatOllama


# ==========================================
# 1. Connect to Ollama Model
# ==========================================

llm = ChatOllama(
    model="deepseek-r1:1.5b",
    temperature=0.3,
    num_predict=4000,
    keep_alive="10m"
)


# ==========================================
# 2. Helper Functions
# ==========================================

def normalize_text(value):
    """Normalize text for duplicate checking."""

    value = str(value).lower().strip()
    value = re.sub(r"[^a-z0-9]+", " ", value)

    return re.sub(r"\s+", " ", value).strip()


def get_section_content(learning_plan, section_number):
    """Extract a numbered main section."""

    pattern = (
        rf"^##\s+{section_number}\.\s+.*?$"
        rf"\s*(.*?)(?=^##\s+\d+\.|\Z)"
    )

    match = re.search(
        pattern,
        learning_plan,
        re.MULTILINE | re.DOTALL
    )

    return match.group(1).strip() if match else ""


def get_bullet_items(content):
    """Extract Markdown bullet points."""

    return re.findall(
        r"^\s*[-*]\s+(.+?)\s*$",
        content,
        re.MULTILINE
    )


def get_label_content(content, label):
    """Extract content under a bold Markdown label."""

    clean_label = label.rstrip(":")

    pattern = (
        rf"\*\*\s*{re.escape(clean_label)}\s*:?\s*\*\*"
        rf"\s*(.*?)"
        rf"(?=\n\s*\*\*|\n\s*#{1,6}\s|\Z)"
    )

    match = re.search(
        pattern,
        content,
        re.DOTALL | re.IGNORECASE
    )

    return match.group(1).strip() if match else ""


def get_day_sections(learning_plan):
    """Extract each Day heading and its content."""

    matches = list(re.finditer(
        r"^###\s+Day\s+(\d+)\s*:\s*(.+?)\s*$",
        learning_plan,
        re.MULTILINE
    ))

    day_sections = {}

    for index, match in enumerate(matches):

        start = match.end()

        if index + 1 < len(matches):
            end = matches[index + 1].start()

        else:
            project_match = re.search(
                r"^##\s+3\.\s+Final Mini Project\s*$",
                learning_plan,
                re.MULTILINE | re.IGNORECASE
            )

            outcomes_match = re.search(
                r"^##\s+4\.\s+Expected Learning Outcomes\s*$",
                learning_plan,
                re.MULTILINE | re.IGNORECASE
            )

            possible_ends = [
                item.start()
                for item in [project_match, outcomes_match]
                if item
            ]

            end = min(possible_ends) if possible_ends else len(
                learning_plan
            )

        day_number = int(match.group(1))

        day_sections[day_number] = {
            "title": match.group(2).strip(),
            "content": learning_plan[start:end].strip()
        }

    return matches, day_sections


def find_similar_topics(all_topics, threshold=0.90):
    """
    Find exact or very similar topic names
    appearing on different days.
    """

    errors = []
    seen_topics = []

    for day_number, topic in all_topics:

        normalized = normalize_text(topic)

        if not normalized:
            continue

        for previous_day, previous_topic, previous_normalized in seen_topics:

            if previous_day == day_number:
                continue

            similarity = SequenceMatcher(
                None,
                normalized,
                previous_normalized
            ).ratio()

            if normalized == previous_normalized or similarity >= threshold:

                errors.append(
                    f"Possible repeated topic: '{topic}' in Day "
                    f"{day_number} is similar to '{previous_topic}' "
                    f"in Day {previous_day}."
                )

                break

        seen_topics.append(
            (day_number, topic, normalized)
        )

    return errors


# ==========================================
# 3. Technology Sequence Validation
# ==========================================

def validate_technology_sequence(day_sections):
    """
    Validate the seven-day Python Full Stack sequence.

    This check is designed for a seven-day roadmap.
    """

    errors = []

    sequence_checks = {
        1: [
            (r"\bpython\b", "Python"),
            (r"\bvariables?\b", "Variables"),
            (r"\bdata types?\b", "Data types")
        ],

        2: [
            (r"\blists?\b", "Lists"),
            (r"\btuples?\b", "Tuples"),
            (r"\bdictionaries\b|\bdict\b", "Dictionaries"),
            (r"\bfunctions?\b", "Functions")
        ],

        3: [
            (r"\bclasses?\b", "Classes"),
            (r"\bobjects?\b", "Objects"),
            (r"\bexceptions?\b|\berror handling\b",
             "Exception handling")
        ],

        4: [
            (r"\bhtml\b", "HTML"),
            (r"\bcss\b", "CSS"),
            (r"\bjavascript\b", "JavaScript")
        ],

        5: [
            (r"\breact(?:\.js)?\b", "React")
        ],

        6: [
            (r"\bfastapi\b", "FastAPI"),
            (r"\bpydantic\b", "Pydantic"),
            (r"\bsql\b", "SQL")
        ],

        7: [
            (r"\breact(?:\.js)?\b", "React"),
            (r"\bfastapi\b", "FastAPI"),
            (
                r"\bintegration\b|\bintegrating\b|"
                r"\baxios\b|\bapi connection\b|"
                r"\bapi integration\b",
                "Frontend and backend integration"
            )
        ]
    }

    for day_number, checks in sequence_checks.items():

        day = day_sections.get(day_number)

        if not day:
            errors.append(
                f"Day {day_number}: Cannot validate technology "
                "sequence because the day is missing."
            )
            continue

        # Validate the actual topics, not just the day explanation.
        topics_content = get_label_content(
            day["content"],
            "Topics to Learn"
        )

        content = topics_content.lower()

        for pattern, expected in checks:

            if not re.search(pattern, content, re.IGNORECASE):
                errors.append(
                    f"Day {day_number}: Topics to Learn is missing "
                    f"{expected}."
                )

        # React should not be introduced before Day 5.
        if day_number < 5 and re.search(
            r"\breact(?:\.js)?\b",
            content,
            re.IGNORECASE
        ):
            errors.append(
                f"Day {day_number}: React appears before "
                "frontend fundamentals."
            )

        # FastAPI should not be introduced before Day 6.
        if day_number < 6 and re.search(
            r"\bfastapi\b",
            content,
            re.IGNORECASE
        ):
            errors.append(
                f"Day {day_number}: FastAPI appears before Day 6."
            )

    return errors


# ==========================================
# 4. Validate Career Goal Overview
# ==========================================

def validate_overview(overview, is_python_fullstack):
    """Validate the five Career Goal Overview items."""

    errors = []

    required_labels = [
        "Career Goal",
        "Personalized Overview",
        "Technologies to Learn",
        "Purpose of Each Technology",
        "Learning Objectives"
    ]

    overview_contents = {}

    for label in required_labels:

        content = get_label_content(overview, label)

        overview_contents[label] = content

        if not content:
            errors.append(
                f"Career Goal Overview is missing or has empty "
                f"content: {label}."
            )

    technologies_content = overview_contents.get(
        "Technologies to Learn",
        ""
    )

    purposes_content = overview_contents.get(
        "Purpose of Each Technology",
        ""
    )

    objectives_content = overview_contents.get(
        "Learning Objectives",
        ""
    )

    technologies = get_bullet_items(technologies_content)
    objectives = get_bullet_items(objectives_content)

    if not technologies:
        errors.append(
            "Technologies to Learn must contain a bullet list."
        )

    if len(objectives) < 5:
        errors.append(
            "Career Goal Overview must contain at least "
            "5 Learning Objectives."
        )

    # Every listed technology must also appear in its purpose section.
    for technology_item in technologies:

        technology = technology_item.strip()

        # Remove a short explanation if the AI adds one
        # to the technology bullet itself.
        technology_name = re.split(
            r"\s*[-:–—]\s*",
            technology,
            maxsplit=1
        )[0].strip()

        if technology_name and not re.search(
            re.escape(technology_name),
            purposes_content,
            re.IGNORECASE
        ):
            errors.append(
                f"Purpose of Each Technology is missing an "
                f"explanation for: {technology_name}."
            )

    if is_python_fullstack:

        required_technologies = [
            "Python",
            "FastAPI",
            "React",
            "JavaScript",
            "HTML",
            "CSS",
            "SQL"
        ]

        for technology in required_technologies:

            if not re.search(
                rf"\b{re.escape(technology)}\b",
                technologies_content,
                re.IGNORECASE
            ):
                errors.append(
                    f"Technologies to Learn is missing "
                    f"{technology}."
                )

            if not re.search(
                rf"\b{re.escape(technology)}\b",
                purposes_content,
                re.IGNORECASE
            ):
                errors.append(
                    f"Purpose of Each Technology is missing "
                    f"{technology}."
                )

    return errors


# ==========================================
# 5. Validate Final Mini Project
# ==========================================

def validate_project(project_section, is_python_fullstack):
    """Validate the final mini-project section."""

    errors = []

    required_labels = [
        "Project Name",
        "Description",
        "Technologies Used",
        "Features",
        "Expected Result"
    ]

    for label in required_labels:

        if not get_label_content(project_section, label):
            errors.append(
                f"Final Mini Project is missing or has empty "
                f"content: {label}."
            )

    if is_python_fullstack:

        project_technologies = get_label_content(
            project_section,
            "Technologies Used"
        )

        required_project_technologies = [
            "Python",
            "FastAPI",
            "React",
            "SQL"
        ]

        for technology in required_project_technologies:

            if not re.search(
                rf"\b{re.escape(technology)}\b",
                project_technologies,
                re.IGNORECASE
            ):
                errors.append(
                    f"Final project Technologies Used is "
                    f"missing {technology}."
                )

    return errors


# ==========================================
# 6. Validate Daily Lessons
# ==========================================

def validate_daily_lessons(day_sections, duration):
    """Validate daily structure, topics and exercises."""

    errors = []
    all_topics = []
    all_exercises = []

    for day_number in range(1, duration + 1):

        day = day_sections.get(day_number)

        if not day:
            continue

        day_content = day["content"]

        required_labels = [
            "Topics to Learn",
            "Short Explanation",
            "Practical Exercises"
        ]

        for label in required_labels:

            if not get_label_content(day_content, label):
                errors.append(
                    f"Day {day_number}: Missing or empty "
                    f"{label}."
                )

        topics_content = get_label_content(
            day_content,
            "Topics to Learn"
        )

        topics = get_bullet_items(topics_content)

        if not topics:
            errors.append(
                f"Day {day_number}: No learning topics found."
            )

        all_topics.extend(
            (day_number, topic)
            for topic in topics
        )

        exercises_content = get_label_content(
            day_content,
            "Practical Exercises"
        )

        exercises = get_bullet_items(exercises_content)

        if len(exercises) < 2:
            errors.append(
                f"Day {day_number}: At least 2 practical "
                "exercises are required."
            )

        all_exercises.extend(
            (day_number, exercise)
            for exercise in exercises
        )

        # Do not allow a separate project section inside a day.
        if re.search(
            r"^\s*(?:\*\*|#{1,6}\s*)"
            r"(?:Final Mini Project|Project Name|Final Project)",
            day_content,
            re.MULTILINE | re.IGNORECASE
        ):
            errors.append(
                f"Day {day_number}: A project section appears "
                "inside daily lessons."
            )

        # Task 6: Day 5 should focus on React.
        if day_number == 5:

            forbidden_day5_topics = [
                (r"\bexception handling\b", "exception handling"),
                (r"\bpython exceptions?\b", "Python exceptions"),
                (r"\btry\s*[-/]\s*except\b", "try-except"),
                (r"\bpython classes\b", "Python classes"),
                (r"\bpython functions\b", "Python functions"),
                (r"\bfastapi\b", "FastAPI backend topics")
            ]

            for pattern, topic_name in forbidden_day5_topics:

                if re.search(
                    pattern,
                    topics_content,
                    re.IGNORECASE
                ):
                    errors.append(
                        f"Day 5: Unrelated topic found in "
                        f"Topics to Learn: {topic_name}."
                    )

            if not re.search(
                r"\breact(?:\.js)?\b",
                topics_content,
                re.IGNORECASE
            ):
                errors.append(
                    "Day 5: React.js is missing from "
                    "Topics to Learn."
                )

        # Task 7: Day 7 should integrate React and FastAPI.
        if day_number == 7:

            if re.search(
                r"\bnode\.?js\b",
                day_content,
                re.IGNORECASE
            ):
                errors.append(
                    "Day 7: Node.js content found. "
                    "Use FastAPI as the backend."
                )

            if not re.search(
                r"\breact(?:\.js)?\b",
                topics_content,
                re.IGNORECASE
            ):
                errors.append(
                    "Day 7: React integration topic is missing."
                )

            if not re.search(
                r"\bfastapi\b",
                topics_content,
                re.IGNORECASE
            ):
                errors.append(
                    "Day 7: FastAPI integration topic is missing."
                )

    # Detect exact and very similar topic names across days.
    errors.extend(
        find_similar_topics(all_topics)
    )

    # Detect repeated exercises across days.
    errors.extend(
        find_similar_topics(
            all_exercises,
            threshold=0.92
        )
    )

    return errors


# ==========================================
# 7. Main Roadmap Validation
# ==========================================

def validate_learning_plan(
    learning_plan,
    duration,
    career_goal
):
    """Run all roadmap quality checks."""

    errors = []

    goal = career_goal.lower()

    is_python_fullstack = (
        "python" in goal
        and (
            "full stack" in goal
            or "fullstack" in goal
        )
    )

    # Check 1: Exact day count and order.
    day_matches, day_sections = get_day_sections(
        learning_plan
    )

    generated_days = [
        match.group(1)
        for match in day_matches
    ]

    expected_days = [
        str(number)
        for number in range(1, duration + 1)
    ]

    if generated_days != expected_days:
        errors.append(
            f"Expected exactly {duration} days in order "
            f"{expected_days}, but received {generated_days}."
        )

    # Check 2: Unique day titles.
    titles = [
        normalize_text(match.group(2))
        for match in day_matches
    ]

    if len(titles) != len(set(titles)):
        errors.append(
            "Duplicate day titles found."
        )

    # Check 3: Required numbered sections.
    expected_sections = [
        "Career Goal Overview",
        "Day-wise Learning Roadmap",
        "Final Mini Project",
        "Expected Learning Outcomes"
    ]

    actual_sections = re.findall(
        r"^##\s+(\d+)\.\s+(.+?)\s*$",
        learning_plan,
        re.MULTILINE
    )

    expected_numbered_sections = [
        (str(number), title)
        for number, title in enumerate(
            expected_sections,
            start=1
        )
    ]

    actual_numbered_sections = [
        (number, title.strip())
        for number, title in actual_sections
    ]

    if actual_numbered_sections != expected_numbered_sections:
        errors.append(
            "Required sections are missing, duplicated, "
            "or incorrectly numbered."
        )

    # Check 4: Career Goal Overview.
    overview = get_section_content(
        learning_plan,
        1
    )

    errors.extend(
        validate_overview(
            overview,
            is_python_fullstack
        )
    )

    # Check 5: Final Mini Project.
    project_section = get_section_content(
        learning_plan,
        3
    )

    errors.extend(
        validate_project(
            project_section,
            is_python_fullstack
        )
    )

    project_count = len(re.findall(
        r"^##\s+3\.\s+Final Mini Project\s*$",
        learning_plan,
        re.MULTILINE | re.IGNORECASE
    ))

    if project_count != 1:
        errors.append(
            "Final Mini Project must appear exactly once."
        )

    # Check 6: Daily lesson structure and content.
    errors.extend(
        validate_daily_lessons(
            day_sections,
            duration
        )
    )

    # Check 7: Python Full Stack technology sequence.
    if is_python_fullstack and duration == 7:

        errors.extend(
            validate_technology_sequence(
                day_sections
            )
        )

    # Check 8: Expected Learning Outcomes.
    outcomes_section = get_section_content(
        learning_plan,
        4
    )

    outcomes = get_bullet_items(
        outcomes_section
    )

    if len(outcomes) < 5:
        errors.append(
            "Expected Learning Outcomes must contain "
            "at least 5 bullet points."
        )

    return (
        (False, errors)
        if errors
        else (
            True,
            ["Learning plan validation successful."]
        )
    )


# ==========================================
# 8. Generate Personalized Learning Roadmap
# ==========================================

def generate_learning_plan(
    career_goal,
    experience,
    skills,
    duration
):

    start_time = perf_counter()

    goal = career_goal.lower()

    is_python_fullstack = (
        "python" in goal
        and (
            "full stack" in goal
            or "fullstack" in goal
        )
    )

    # --------------------------------------
    # Technology instructions
    # --------------------------------------

    if is_python_fullstack:

        technology_instructions = """
For a 7-day Python Full Stack Developer roadmap,
follow this learning sequence:

Day 1: Python Fundamentals
- Variables, data types, operators, conditions and loops.

Day 2: Python Data Structures and Functions
- Lists, tuples, dictionaries, sets and functions.

Day 3: Python OOP and Exception Handling
- Classes, objects, inheritance, encapsulation and exceptions.

Day 4: Frontend Fundamentals
- HTML, CSS, JavaScript and DOM basics.

Day 5: React.js Fundamentals
- Components, JSX, props, state, useState and event handling.

Day 6: Backend Development
- FastAPI, REST APIs, Pydantic validation and SQL.

Day 7: Full Stack Integration
- Connect React frontend with FastAPI backend.
- Axios, HTTP requests, API integration and testing.

IMPORTANT:
- HTML, CSS and JavaScript must come before React.
- Do not introduce React before Day 5.
- Do not introduce FastAPI before Day 6.
- Do not skip FastAPI.
- Do not use Node.js as the backend.
- Day 5 must focus on React, not Python exception handling.
- Day 7 must be a normal learning day.
- Day 7 must teach React and FastAPI integration.
- Do not turn Day 7 into a separate project day.
- The only final mini-project belongs in Section 3.

TOPIC UNIQUENESS:
- Do not repeat the same topic across different days.
- Do not repeat Python functions on multiple days.
- Do not repeat React fundamentals on multiple days.
- Exercises may use previously learned skills,
  but each exercise must have a different task.
- Every day must introduce new learning.

For durations other than 7 days,
distribute these learning phases logically.
Do not force the seven-day sequence into a different duration.
"""

    else:

        technology_instructions = """
Choose technologies relevant to the user's career goal.
Follow a logical beginner-to-advanced learning sequence.
Adapt the roadmap to the user's experience and skills.
Avoid unrelated technologies and repeated topics.
"""

    # --------------------------------------
    # AI Prompt
    # --------------------------------------

    prompt = f"""
You are an expert AI learning coach and technical mentor.

Create a practical, realistic and personalized learning roadmap.

================ USER DETAILS ================

Career Goal: {career_goal}
Experience Level: {experience}
Existing Skills: {skills}
Duration: {duration} days

================ CORE INSTRUCTIONS ================

1. Generate exactly {duration} learning days.
2. Use day numbers in correct order.
3. Give every day a unique and meaningful title.
4. Follow a logical learning sequence.
5. Consider the user's experience and existing skills.
6. Avoid unnecessarily teaching skills already mastered.
7. Select technologies relevant to the career goal.
8. Introduce new concepts progressively.
9. Avoid repeating topics, explanations and exercises.
10. Include at least 2 practical exercises per day.
11. Explain concepts using simple English.
12. Include exactly one final mini-project.
13. Include learning outcomes only in Section 4.
14. Do not create additional project sections.
15. Do not use generic day titles.
16. Complete all sections without unfinished sentences.

================ CONTENT QUALITY RULES ================

1. Teach each main concept in only one day.
2. Do not repeat the same exercise across different days.
3. Make exercises progressively more challenging.
4. Keep the roadmap realistic for the given duration.
5. Ensure every exercise matches that day's topics.
6. Do not add unrelated technologies.
7. Do not skip important prerequisite concepts.
8. Do not rename an old topic to make it appear new.
9. Advanced topics may build on previous knowledge,
   but must teach a new skill.
10. Review all daily topics before returning the roadmap.

================ TECHNOLOGY RULES ================

{technology_instructions}

Use only real and relevant technologies.

For Python Full Stack Developer goals, include:
- Python
- FastAPI
- React.js
- JavaScript
- HTML
- CSS
- SQL

Do not invent technology names.
Do not introduce Flask unless specifically requested.
Do not use React-UI as a technology name.
Do not force technologies into unrelated career goals.

================ PROJECT RULES ================

1. Every day must contain normal learning topics and exercises.
2. Day {duration} must also be a normal learning day.
3. Never create a project inside daily lessons.
4. Describe the complete mini-project only in Section 3.
5. Include exactly one integrated mini-project.
6. The final project must use technologies covered in the roadmap.
7. Do not duplicate project descriptions or features.

For Python Full Stack Developer goals:
- Use Python and FastAPI for backend development.
- Use React.js, JavaScript, HTML and CSS for frontend development.
- Include SQL for database operations.
- Include frontend-backend integration.
- Include realistic CRUD features.
- Do not use Node.js as a replacement for FastAPI.

================ DAILY STRUCTURE RULES ================

Every day must contain exactly these three parts:

**Topics to Learn:**
- Relevant topic 1
- Relevant topic 2

**Short Explanation:**
Explain the concepts in simple English.

**Practical Exercises:**
- Exercise 1
- Exercise 2

Do not add a project section inside daily lessons.

================ OUTPUT FORMAT ================

# Personalized Learning Roadmap

## 1. Career Goal Overview

**Career Goal:**
Write the user's exact career goal.

**Personalized Overview:**
Explain what the learner will learn, why it matters,
and how the technologies work together.

**Technologies to Learn:**
- List each relevant technology separately.
- Include only technologies related to the career goal.
- Avoid duplicate technologies.

**Purpose of Each Technology:**
- Explain the purpose of every technology listed above.
- Each technology must have exactly one corresponding explanation.
- Do not skip any technology.
- Do not include unrelated technologies.

**Learning Objectives:**
- List at least five clear learning objectives.
- Match the user's experience level and career goal.
- Use specific and practical objectives.
- Do not repeat the complete daily roadmap here.

## 2. Day-wise Learning Roadmap

Generate exactly {duration} days.

Use this format:

### Day 1: Meaningful Topic Title

**Topics to Learn:**
- Topic 1
- Topic 2

**Short Explanation:**
Explain the concepts and their importance.

**Practical Exercises:**
- Exercise 1
- Exercise 2

Continue the same structure until Day {duration}.

IMPORTANT:
- Do not add extra days.
- Follow a logical technology learning sequence.
- Do not repeat the same topics across different days.
- Include at least two practical exercises per day.
- Every day must introduce useful learning progress.
- Day {duration} must be a normal learning day,
  not automatically a project day.

## 3. Final Mini Project

**Project Name:**
Give one meaningful project name.

**Description:**
Explain the project and its purpose.

**Technologies Used:**
- Include only relevant technologies.
- Use technologies covered in the roadmap.
- Do not duplicate technology names.
- Do not introduce an unrelated backend framework.

**Features:**
- Feature 1
- Feature 2
- Feature 3

**Expected Result:**
Explain the final project result.

## 4. Expected Learning Outcomes

- Outcome 1
- Outcome 2
- Outcome 3
- Outcome 4
- Outcome 5

Provide at least five specific and useful outcomes.
Connect every outcome to the topics covered.
Avoid repeating the same outcomes.

================ FINAL INSTRUCTIONS ================

- Follow the exact section structure.
- Do not generate a Final Validation section.
- Do not repeat the Final Mini Project.
- Do not repeat the Expected Learning Outcomes.
- Do not include placeholder text.
- Return only the completed Markdown roadmap.

================ FINAL VALIDATION ================

Before returning the answer, verify:

1. Exactly {duration} days are included.
2. Day numbers are in the correct order.
3. All day titles are unique.
4. Topics and exercises are not repeated.
5. Every day has all three required parts.
6. Every day contains at least 2 exercises.
7. Day {duration} is a normal learning day.
8. Exactly one final mini-project is included.
9. The final project appears only in Section 3.
10. All four sections have correct numbering.
11. At least 5 learning objectives are included.
12. At least 5 learning outcomes are included.
13. All content is relevant to the career goal.
14. All five Career Goal Overview items are complete.
15. Every listed technology has a purpose explanation.
16. The final project matches the career goal.
17. The Markdown is complete and readable.

Return only the completed Markdown roadmap.
"""

    # --------------------------------------
    # Generate roadmap
    # --------------------------------------

    prompt_time = perf_counter()

    response = llm.invoke(prompt)

    generation_time = perf_counter()

    learning_plan = response.content

    if not isinstance(learning_plan, str):
        learning_plan = str(learning_plan)

    # --------------------------------------
    # Validate roadmap
    # --------------------------------------

    is_valid, validation_messages = validate_learning_plan(
        learning_plan,
        duration,
        career_goal
    )

    print("\n========== ROADMAP VALIDATION ==========")

    for message in validation_messages:
        print(message)

    print(
        "Final Status:",
        "VALID" if is_valid else "NEEDS IMPROVEMENT"
    )

    print("========================================\n")

    # --------------------------------------
    # Execution time
    # --------------------------------------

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

    # Return generated Markdown to FastAPI.
    # Validation errors are printed, not automatically fixed.
    return learning_plan
