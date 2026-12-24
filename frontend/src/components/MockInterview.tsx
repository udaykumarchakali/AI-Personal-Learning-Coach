
import { useState } from "react";

import {
  generateInterview,
  submitInterview,
  saveInterviewProgress,
  type InterviewRequest,
  type InterviewResponse,
  type InterviewResultResponse,
} from "../services/api";

import "./MockInterview.css";

function MockInterview() {
  // ==========================================
  // 1. STATE MANAGEMENT
  // ==========================================

  const [formData, setFormData] = useState<InterviewRequest>({
    career_goal: "Python Full Stack Developer",
    topic: "React.js",
    experience: "Beginner",
    number_of_questions: 5,
  });

  const [interview, setInterview] =
    useState<InterviewResponse | null>(null);

  const [answers, setAnswers] = useState<Record<number, string>>({});

  const [evaluation, setEvaluation] =
    useState<InterviewResultResponse | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showSettings, setShowSettings] = useState(false);

  // ==========================================
  // 2. HANDLE FORM INPUT CHANGES
  // ==========================================

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]:
        name === "number_of_questions"
          ? Number(value)
          : value,
    }));
  }

  // ==========================================
  // 3. GENERATE INTERVIEW
  // ==========================================

  async function handleGenerateInterview() {
    setError("");
    setMessage("");

    if (!formData.career_goal.trim()) {
      setError("Please enter your career goal.");
      return;
    }

    if (!formData.topic.trim()) {
      setError("Please enter an interview topic.");
      return;
    }

    if (
      !Number.isInteger(formData.number_of_questions) ||
      formData.number_of_questions < 1 ||
      formData.number_of_questions > 20
    ) {
      setError("Please select between 1 and 20 questions.");
      return;
    }

    try {
      setLoading(true);

      const response = await generateInterview(formData);

      if (
        !response.interview_id ||
        !Array.isArray(response.questions) ||
        response.questions.length === 0
      ) {
        throw new Error("Backend returned an invalid interview.");
      }

      console.log("Interview ID:", response.interview_id);
      console.log("Generated Interview:", response);

      setInterview(response);
      setAnswers({});
      setEvaluation(null);
      setShowSettings(false);

      setMessage("Interview generated successfully!");
    } catch (err: unknown) {
      console.error("Interview Generation Error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to generate interview. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // 4. GENERATE NEW QUESTIONS
  // Keeps current settings.
  // ==========================================

  function handleGenerateNewQuestions() {
    handleGenerateInterview();
  }

  // ==========================================
  // 5. CHANGE INTERVIEW SETTINGS
  // ==========================================

  function handleChangeSettings() {
    setShowSettings(true);
    setError("");
    setMessage("");
  }

  // ==========================================
  // 6. CANCEL SETTINGS
  // ==========================================

  function handleCancelSettings() {
    setShowSettings(false);
    setError("");
    setMessage("");
  }

  // ==========================================
  // 7. HANDLE ANSWER INPUT
  // ==========================================

  function handleAnswerChange(
    questionId: number,
    answer: string
  ) {
    setAnswers((previousAnswers) => ({
      ...previousAnswers,
      [questionId]: answer,
    }));
  }

  // ==========================================
  // 8. SUBMIT INTERVIEW AND SAVE PROGRESS
  // ==========================================

  async function handleSubmitInterview() {
    if (!interview) {
      setError("Please generate an interview first.");
      return;
    }

    setError("");
    setMessage("");

    const unansweredQuestions = interview.questions.filter(
      (question) => !answers[question.question_id]?.trim()
    );

    if (unansweredQuestions.length > 0) {
      setError("Please answer all questions before submitting.");
      return;
    }

    try {
      setLoading(true);

      const formattedAnswers = interview.questions.map(
        (question) => ({
          question_id: question.question_id,
          answer: answers[question.question_id].trim(),
        })
      );

      console.log("Submitting Interview ID:", interview.interview_id);
      console.log("Submitting Answers:", formattedAnswers);

      // Submit answers to backend
      const response = await submitInterview({
        interview_id: interview.interview_id,
        answers: formattedAnswers,
      });

      // Display evaluation results
      setEvaluation(response);
      setMessage("Interview submitted successfully!");

      console.log("Interview Evaluation:", response);

      // Save interview progress separately
      try {
        await saveInterviewProgress(
          `${formData.topic.trim()} Mock Interview`,
          response.score,
          response.total_questions,
          response.percentage
        );

        console.log("Interview progress saved successfully!");
      } catch (progressError) {
        console.error("Interview Progress Save Error:", progressError);

        setError(
          "Interview completed successfully, but progress could not be saved. Please try again later."
        );
      }
    } catch (err: unknown) {
      console.error("Interview Submission Error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit interview. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // 9. RESET INTERVIEW
  // Keeps the same questions.
  // ==========================================

  function handleReset() {
    setAnswers({});
    setEvaluation(null);
    setError("");
    setMessage("Interview reset successfully!");
  }

  // ==========================================
  // 10. RENDER UI
  // ==========================================

  return (
    <div className="mock-interview-container">

      {/* HEADER */}

      <div className="mock-interview-header">
        <h2>AI Mock Interview</h2>

        <p>
          Practice interview questions and improve your
          technical skills with AI feedback.
        </p>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="interview-error">
          {error}
        </div>
      )}

      {/* SUCCESS MESSAGE */}

      {message && (
        <div className="interview-success">
          {message}
        </div>
      )}

      {/* INTERVIEW SETTINGS */}

      {(!interview || showSettings) && (
        <div className="interview-form">

          <h3>
            {interview
              ? "Change Interview Settings"
              : "Interview Settings"}
          </h3>

          <div className="interview-form-group">
            <label htmlFor="career_goal">
              Career Goal
            </label>

            <input
              id="career_goal"
              type="text"
              name="career_goal"
              value={formData.career_goal}
              onChange={handleChange}
              placeholder="Python Full Stack Developer"
              disabled={loading}
            />
          </div>

          <div className="interview-form-group">
            <label htmlFor="topic">
              Interview Topic
            </label>

            <input
              id="topic"
              type="text"
              name="topic"
              value={formData.topic}
              onChange={handleChange}
              placeholder="Example: React.js"
              disabled={loading}
            />
          </div>

          <div className="interview-form-group">
            <label htmlFor="experience">
              Experience Level
            </label>

            <select
              id="experience"
              name="experience"
              value={formData.experience}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="interview-form-group">
            <label htmlFor="number_of_questions">
              Number of Questions
            </label>

            <select
              id="number_of_questions"
              name="number_of_questions"
              value={formData.number_of_questions}
              onChange={handleChange}
              disabled={loading}
            >
              {[5, 10, 15, 20].map((number) => (
                <option key={number} value={number}>
                  {number} Questions
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="primary-btn"
            onClick={handleGenerateInterview}
            disabled={loading}
          >
            {loading
              ? "Generating Interview..."
              : interview
                ? "Generate Interview With New Settings"
                : "Generate Interview"}
          </button>

          {interview && (
            <button
              type="button"
              className="secondary-btn"
              onClick={handleCancelSettings}
              disabled={loading}
            >
              Cancel
            </button>
          )}

        </div>
      )}

      {/* INTERVIEW QUESTIONS */}

      {interview && !evaluation && !showSettings && (
        <div className="interview-questions">

          <h3>Answer Your Interview Questions</h3>

          {interview.questions.map((question, index) => (
            <div
              className="question-card"
              key={question.question_id}
            >
              <h4>Question {index + 1}</h4>

              <p>{question.question}</p>

              <textarea
                value={answers[question.question_id] || ""}
                onChange={(event) =>
                  handleAnswerChange(
                    question.question_id,
                    event.target.value
                  )
                }
                placeholder="Type your answer here..."
                rows={4}
                disabled={loading}
              />
            </div>
          ))}

          <button
            type="button"
            className="primary-btn"
            onClick={handleSubmitInterview}
            disabled={loading}
          >
            {loading
              ? "Evaluating Interview..."
              : "Submit Interview"}
          </button>

        </div>
      )}

      {/* INTERVIEW EVALUATION RESULTS */}

      {evaluation && !showSettings && (
        <div className="evaluation-section">

          <h2>Interview Evaluation</h2>

          <div className="score-card">
            <h3 className="score-value">
              {evaluation.score} / {evaluation.total_questions}
            </h3>

            <p>Your Interview Score</p>

            <h2>{evaluation.percentage}%</h2>
          </div>

          <h3>Detailed Feedback</h3>

          {evaluation.results.map((result, index) => (
            <div
              className="result-card"
              key={result.question_id}
            >
              <h4>Question {index + 1}</h4>

              <p>
                <strong>Question:</strong> {result.question}
              </p>

              <p>
                <strong>Your Answer:</strong>{" "}
                {result.selected_answer || "No answer"}
              </p>

              <p>
                <strong>Score:</strong> {result.score}
              </p>

              <div className="feedback-box">
                <h4>Strengths</h4>

                {Array.isArray(result.strengths) ? (
                  <ul>
                    {result.strengths.map((strength, i) => (
                      <li key={i}>{strength}</li>
                    ))}
                  </ul>
                ) : (
                  <p>{result.strengths}</p>
                )}

                <h4>Areas for Improvement</h4>

                {Array.isArray(result.improvements) ? (
                  <ul>
                    {result.improvements.map((improvement, i) => (
                      <li key={i}>{improvement}</li>
                    ))}
                  </ul>
                ) : (
                  <p>{result.improvements}</p>
                )}

                <h4>Suggested Answer</h4>

                <p>{result.suggested_answer}</p>
              </div>
            </div>
          ))}

          {/* INTERVIEW ACTION BUTTONS */}

          <div className="interview-actions">

            <button
              type="button"
              className="primary-btn"
              onClick={handleReset}
              disabled={loading}
            >
              Reset Interview
            </button>

            <button
              type="button"
              className="secondary-btn"
              onClick={handleGenerateNewQuestions}
              disabled={loading}
            >
              {loading
                ? "Generating New Questions..."
                : "Generate New Questions"}
            </button>

            <button
              type="button"
              className="secondary-btn"
              onClick={handleChangeSettings}
              disabled={loading}
            >
              Change Interview Settings
            </button>

          </div>

        </div>
      )}

    </div>
  );
}

export default MockInterview;
