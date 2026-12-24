import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  generateDailyLesson,
  saveLessonProgress,
  type DailyLessonRequest,
} from "../services/api";

import "./DailyLesson.css";

interface DailyLessonProps {
  careerGoal: string;
  learningContext: string;
}

function DailyLesson({
  careerGoal,
  learningContext,
}: DailyLessonProps) {
  // ==========================================
  // 1. COMPONENT STATES
  // ==========================================

  const [day, setDay] = useState<number>(1);
  const [topic, setTopic] = useState<string>("");
  const [lesson, setLesson] = useState<string>("");

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const [completed, setCompleted] = useState<boolean>(false);
  const [savingProgress, setSavingProgress] = useState<boolean>(false);

  // ==========================================
  // 2. GENERATE DAILY LESSON
  // ==========================================

  const handleGenerateLesson = async () => {
    if (!careerGoal.trim()) {
      setError("Please generate your learning roadmap first.");
      return;
    }

    if (!topic.trim()) {
      setError("Please enter a lesson topic.");
      return;
    }

    if (!Number.isInteger(day) || day < 1 || day > 365) {
      setError("Please enter a learning day between 1 and 365.");
      return;
    }

    const requestData: DailyLessonRequest = {
      career_goal: careerGoal,
      day: day,
      topic: topic.trim(),
      learning_context: learningContext,
    };

    try {
      setLoading(true);
      setError("");
      setLesson("");
      setCompleted(false);

      const response = await generateDailyLesson(requestData);

      setLesson(response.lesson);
    } catch (err: unknown) {
      console.error("Daily Lesson Error:", err);

      setError(
        "Unable to generate the daily lesson. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 3. SAVE LESSON PROGRESS
  // ==========================================

  const handleMarkCompleted = async () => {
    if (!lesson || !topic.trim() || completed || savingProgress) {
      return;
    }

    try {
      setSavingProgress(true);
      setError("");

      // Save lesson progress to backend

      await saveLessonProgress(topic.trim());

      setCompleted(true);

      console.log("Lesson progress saved successfully!");
    } catch (err: unknown) {
      console.error("Save Lesson Progress Error:", err);

      setError(
        "Unable to save lesson progress. Please try again."
      );
    } finally {
      setSavingProgress(false);
    }
  };

  // ==========================================
  // 4. FRONTEND UI
  // ==========================================

  return (
    <div className="daily-lesson-container">
      <div className="daily-lesson-header">
        <h2>Daily Learning Lessons</h2>

        <p>
          Learn your roadmap topics step by step with AI.
        </p>
      </div>

      {/* Lesson Input Form */}

      <div className="daily-lesson-form">
        <div className="lesson-input-group">
          <label htmlFor="lesson-day">
            Select Learning Day
          </label>

          <input
            id="lesson-day"
            type="number"
            min="1"
            max="365"
            value={day}
            onChange={(e) => {
              setDay(Number(e.target.value));
            }}
          />
        </div>

        <div className="lesson-input-group">
          <label htmlFor="lesson-topic">
            Lesson Topic
          </label>

          <input
            id="lesson-topic"
            type="text"
            placeholder="Example: Python Variables"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
        </div>

        <button
          type="button"
          className="generate-lesson-btn"
          onClick={handleGenerateLesson}
          disabled={loading}
        >
          {loading
            ? "Generating Lesson..."
            : "Generate Daily Lesson"}
        </button>
      </div>

      {/* Error Message */}

      {error && (
        <div className="lesson-error">
          {error}
        </div>
      )}

      {/* Loading Message */}

      {loading && (
        <div className="lesson-loading">
          AI is preparing your personalized lesson...
        </div>
      )}

      {/* Generated Lesson */}

      {lesson && (
        <div className="generated-lesson">
          <h3>Your Generated Lesson</h3>

          <div className="lesson-markdown">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {lesson}
            </ReactMarkdown>
          </div>

          {/* Mark as Completed Button */}

          <div className="lesson-completion-section">
            <button
              type="button"
              className="complete-lesson-btn"
              onClick={handleMarkCompleted}
              disabled={completed || savingProgress}
            >
              {savingProgress
                ? "Saving Progress..."
                : completed
                ? "Lesson Completed"
                : "Mark as Completed"}
            </button>

            {completed && (
              <p className="lesson-completed-message">
                Lesson completed! Your progress has been saved.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default DailyLesson;