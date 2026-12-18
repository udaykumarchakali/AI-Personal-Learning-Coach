
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  generateDailyLesson,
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
  // 1. Component States
  // ==========================================

  const [day, setDay] = useState<number>(1);
  const [topic, setTopic] = useState<string>("");

  const [lesson, setLesson] = useState<string>("");

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");


  // ==========================================
  // 2. Generate Daily Lesson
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
  // 3. UI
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

        </div>

      )}

    </div>

  );
}

export default DailyLesson;
