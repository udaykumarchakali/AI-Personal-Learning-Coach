
import sqlite3
from pathlib import Path
from typing import Optional


# Store database inside the backend folder
DATABASE_PATH = Path(__file__).resolve().parents[2] / "progress.db"


def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS progress_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                activity_type TEXT NOT NULL,
                title TEXT NOT NULL,
                score REAL,
                total REAL,
                percentage REAL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)
        connection.commit()


def save_progress(
    activity_type: str,
    title: str,
    score: Optional[float] = None,
    total: Optional[float] = None,
    percentage: Optional[float] = None,
):
    with get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO progress_records
            (activity_type, title, score, total, percentage)
            VALUES (?, ?, ?, ?, ?)
            """,
            (activity_type, title, score, total, percentage),
        )
        connection.commit()
        return cursor.lastrowid


def get_progress():
    with get_connection() as connection:
        lesson_count = connection.execute("""
            SELECT COUNT(*) AS total
            FROM progress_records
            WHERE activity_type = 'lesson'
        """).fetchone()["total"]

        quiz_stats = connection.execute("""
            SELECT
                COUNT(*) AS total,
                AVG(percentage) AS average_percentage
            FROM progress_records
            WHERE activity_type = 'quiz'
        """).fetchone()

        interview_stats = connection.execute("""
            SELECT
                COUNT(*) AS total,
                AVG(percentage) AS average_percentage
            FROM progress_records
            WHERE activity_type = 'interview'
        """).fetchone()

        recent_activities = connection.execute("""
            SELECT id, activity_type, title, score, total,
                   percentage, created_at
            FROM progress_records
            ORDER BY id DESC
            LIMIT 10
        """).fetchall()

        return {
            "total_lessons_completed": lesson_count,
            "total_quizzes_attempted": quiz_stats["total"],
            "average_quiz_percentage": round(
                quiz_stats["average_percentage"] or 0, 2
            ),
            "total_interviews_completed": interview_stats["total"],
            "average_interview_percentage": round(
                interview_stats["average_percentage"] or 0, 2
            ),
            "recent_activities": [
                dict(activity) for activity in recent_activities
            ],
        }
