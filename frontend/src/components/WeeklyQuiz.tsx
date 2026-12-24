
import { useState } from "react";

import {
  generateQuiz,
  submitQuiz,
  saveQuizProgress,
  type QuizResponse,
  type QuizResultResponse,
  type QuizRequest,
} from "../services/api";

import "./WeeklyQuiz.css";

function WeeklyQuiz() {
  // ==========================================
  // 1. STATE MANAGEMENT
  // ==========================================

  const [formData, setFormData] = useState<QuizRequest>({
    career_goal: "Python Full Stack Developer",
    topic: "HTML Fundamentals",
    number_of_questions: 5,
  });

  const [quiz, setQuiz] = useState<QuizResponse | null>(null);

  const [answers, setAnswers] = useState<
    Record<number, "A" | "B" | "C" | "D">
  >({});

  const [quizResult, setQuizResult] =
    useState<QuizResultResponse | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showSettings, setShowSettings] = useState(false);

  // ==========================================
  // 2. HANDLE FORM INPUT CHANGES
  // ==========================================

  function handleInputChange(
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
  // 3. GENERATE QUIZ
  // ==========================================

  async function handleGenerateQuiz() {
    setError("");
    setSuccessMessage("");

    if (!formData.career_goal.trim()) {
      setError("Please enter your career goal.");
      return;
    }

    if (!formData.topic.trim()) {
      setError("Please enter a quiz topic.");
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

      const response = await generateQuiz(formData);

      if (
        !response.quiz_id ||
        !Array.isArray(response.questions) ||
        response.questions.length === 0
      ) {
        throw new Error("Backend returned an invalid quiz.");
      }

      console.log("New Quiz ID:", response.quiz_id);
      console.log("Generated Quiz:", response);

      setQuiz(response);
      setAnswers({});
      setQuizResult(null);
      setShowSettings(false);

      setSuccessMessage("Quiz generated successfully!");
    } catch (err: unknown) {
      console.error("Quiz Generation Error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to generate quiz. Please try again."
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
    handleGenerateQuiz();
  }

  // ==========================================
  // 5. CHANGE QUIZ SETTINGS
  // ==========================================

  function handleChangeSettings() {
    setShowSettings(true);
    setError("");
    setSuccessMessage("");
  }

  // ==========================================
  // 6. CANCEL SETTINGS
  // ==========================================

  function handleCancelSettings() {
    setShowSettings(false);
    setError("");
    setSuccessMessage("");
  }

  // ==========================================
  // 7. HANDLE ANSWER SELECTION
  // ==========================================

  function handleAnswerChange(
    questionIndex: number,
    selectedOption: "A" | "B" | "C" | "D"
  ) {
    setAnswers((previousAnswers) => ({
      ...previousAnswers,
      [questionIndex]: selectedOption,
    }));
  }

  // ==========================================
  // 8. SUBMIT QUIZ AND SAVE PROGRESS
  // ==========================================

  async function handleSubmitQuiz() {
    if (!quiz) {
      setError("Please generate a quiz first.");
      return;
    }

    setError("");
    setSuccessMessage("");

    if (Object.keys(answers).length !== quiz.questions.length) {
      setError("Please answer all questions before submitting.");
      return;
    }

    try {
      setLoading(true);

      console.log("Submitting Quiz ID:", quiz.quiz_id);
      console.log("Submitting Answers:", answers);

      // Submit quiz answers to backend
      const response = await submitQuiz({
        quiz_id: quiz.quiz_id,
        answers,
      });

      // Display quiz result
      setQuizResult(response);
      setSuccessMessage("Quiz submitted successfully!");

      console.log("Quiz Result:", response);

      // Save quiz progress separately
      try {
        await saveQuizProgress(
          formData.topic.trim(),
          response.score,
          response.total_questions,
          response.percentage
        );

        console.log("Quiz progress saved successfully!");
      } catch (progressError) {
        console.error("Quiz Progress Save Error:", progressError);

        setError(
          "Quiz submitted successfully, but progress could not be saved. Please try again later."
        );
      }
    } catch (err: unknown) {
      console.error("Quiz Submission Error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit quiz. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // 9. RESET QUIZ
  // Keeps the same quiz and quiz ID.
  // ==========================================

  function handleResetQuiz() {
    setAnswers({});
    setQuizResult(null);
    setError("");
    setSuccessMessage("Quiz reset successfully!");
  }

  // ==========================================
  // 10. RENDER UI
  // ==========================================

  return (
    <div className="weekly-quiz-container">

      {/* HEADER */}

      <div className="weekly-quiz-header">
        <h2>AI Weekly Quiz</h2>

        <p>
          Test your knowledge with AI-generated questions
          based on your learning goals.
        </p>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="quiz-error">
          {error}
        </div>
      )}

      {/* SUCCESS MESSAGE */}

      {successMessage && (
        <div className="quiz-success">
          {successMessage}
        </div>
      )}

      {/* QUIZ SETTINGS FORM */}

      {(!quiz || showSettings) && (
        <div className="quiz-form">

          <h3 className="quiz-form-title">
            {quiz ? "Change Quiz Settings" : "Quiz Settings"}
          </h3>

          <div className="quiz-form-group">
            <label htmlFor="career_goal">
              Career Goal
            </label>

            <input
              id="career_goal"
              type="text"
              name="career_goal"
              value={formData.career_goal}
              onChange={handleInputChange}
              placeholder="Example: Python Full Stack Developer"
              disabled={loading}
            />
          </div>

          <div className="quiz-form-group">
            <label htmlFor="topic">
              Quiz Topic
            </label>

            <input
              id="topic"
              type="text"
              name="topic"
              value={formData.topic}
              onChange={handleInputChange}
              placeholder="Example: HTML Fundamentals"
              disabled={loading}
            />
          </div>

          <div className="quiz-form-group">
            <label htmlFor="number_of_questions">
              Number of Questions
            </label>

            <select
              id="number_of_questions"
              name="number_of_questions"
              value={formData.number_of_questions}
              onChange={handleInputChange}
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
            className="quiz-primary-button"
            onClick={handleGenerateQuiz}
            disabled={loading}
          >
            {loading
              ? "Generating Quiz..."
              : quiz
                ? "Generate Quiz With New Settings"
                : "Generate Quiz"}
          </button>

          {quiz && (
            <button
              type="button"
              className="quiz-secondary-button"
              onClick={handleCancelSettings}
              disabled={loading}
            >
              Cancel
            </button>
          )}

        </div>
      )}

      {/* QUIZ QUESTIONS */}

      {quiz && !quizResult && !showSettings && (
        <div className="quiz-questions-section">

          <div className="quiz-progress">
            <p>
              Answered: {Object.keys(answers).length} /{" "}
              {quiz.questions.length}
            </p>
          </div>

          {quiz.questions.map((question, index) => (
            <div
              className="quiz-question-card"
              key={index}
            >
              <h3>
                Question {index + 1}
              </h3>

              <p className="quiz-question-text">
                {question.question}
              </p>

              <div className="quiz-options">
                {(["A", "B", "C", "D"] as const).map(
                  (option) => (
                    <label
                      key={option}
                      className={`quiz-option ${
                        answers[index] === option
                          ? "selected"
                          : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${index}`}
                        value={option}
                        checked={answers[index] === option}
                        onChange={() =>
                          handleAnswerChange(index, option)
                        }
                        disabled={loading}
                      />

                      <span>
                        <strong>{option}.</strong>{" "}
                        {question.options[option]}
                      </span>
                    </label>
                  )
                )}
              </div>
            </div>
          ))}

          <button
            type="button"
            className="quiz-primary-button"
            onClick={handleSubmitQuiz}
            disabled={loading}
          >
            {loading ? "Submitting Quiz..." : "Submit Quiz"}
          </button>

        </div>
      )}

      {/* QUIZ RESULTS */}

      {quizResult && !showSettings && (
        <div className="quiz-results-section">

          <h2>Quiz Results</h2>

          <div className="quiz-score-card">
            <h3>
              {quizResult.score} / {quizResult.total_questions}
            </h3>

            <p>Your Score</p>

            <h2>{quizResult.percentage}%</h2>
          </div>

          <h3>Answer Explanations</h3>

          {quizResult.results.map((result, index) => (
            <div
              className="quiz-result-card"
              key={index}
            >
              <h4>Question {index + 1}</h4>

              <p>{result.question}</p>

              <p>
                Your Answer:{" "}
                {result.selected_answer ?? "Not answered"}
              </p>

              <p>
                Correct Answer: {result.correct_answer}
              </p>

              <p
                className={
                  result.is_correct
                    ? "correct-answer"
                    : "wrong-answer"
                }
              >
                {result.is_correct
                  ? "Correct Answer"
                  : "Incorrect Answer"}
              </p>

              <p>
                <strong>Explanation:</strong>{" "}
                {result.explanation}
              </p>
            </div>
          ))}

          {/* QUIZ ACTION BUTTONS */}

          <div className="quiz-action-buttons">

            <button
              type="button"
              className="quiz-primary-button"
              onClick={handleResetQuiz}
              disabled={loading}
            >
              Reset Quiz
            </button>

            <button
              type="button"
              className="quiz-new-questions-button"
              onClick={handleGenerateNewQuestions}
              disabled={loading}
            >
              {loading
                ? "Generating New Questions..."
                : "Generate New Questions"}
            </button>

            <button
              type="button"
              className="quiz-settings-button"
              onClick={handleChangeSettings}
              disabled={loading}
            >
              Change Quiz Settings
            </button>

          </div>

        </div>
      )}

    </div>
  );
}

export default WeeklyQuiz;
