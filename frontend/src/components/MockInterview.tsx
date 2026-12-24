
import { useEffect, useState, type ChangeEvent } from "react";

import {
  generateInterview,
  submitInterview,
  saveInterviewProgress,
  type InterviewRequest,
  type InterviewResponse,
  type InterviewResultResponse,
  type InterviewAnswer,
} from "../services/api";

import { useSpeech } from "../hooks/useSpeech";

import "./MockInterview.css";
import "./Voice.css";

function MockInterview() {
  // 1. Interview settings
  const [formData, setFormData] = useState<InterviewRequest>({
    career_goal: "Python Full Stack Developer",
    topic: "React.js",
    experience: "Beginner",
    number_of_questions: 5,
  });

  // 2. Interview state
  const [interview, setInterview] =
    useState<InterviewResponse | null>(null);

  const [answers, setAnswers] = useState<InterviewAnswer[]>([]);

  // 3. Evaluation state
  const [evaluation, setEvaluation] =
    useState<InterviewResultResponse | null>(null);

  // 4. UI state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // 5. Voice hook
  const {
    isListening,
    speechError,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  } = useSpeech();

  // 6. Current question
  const currentQuestion = interview?.questions[currentQuestionIndex];

  // 7. Current answer
  const currentAnswer =
    answers.find(
      (item) => item.question_id === currentQuestion?.question_id
    )?.answer || "";

  // 8. Automatically read current question
  useEffect(() => {
    if (currentQuestion?.question && !evaluation) {
      speak(currentQuestion.question);
    }

    return () => {
      stopSpeaking();
    };
  }, [currentQuestion?.question, evaluation, speak, stopSpeaking]);

  // 9. Handle settings changes
  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]:
        name === "number_of_questions" ? Number(value) : value,
    }));
  };

  // 10. Generate interview
  const handleGenerateInterview = async () => {
    stopListening();
    stopSpeaking();

    setCurrentQuestionIndex(0);
    setLoading(true);
    setError("");
    setMessage("");
    setInterview(null);
    setEvaluation(null);
    setAnswers([]);

    try {
      const response = await generateInterview(formData);

      setInterview(response);

      setAnswers(
        response.questions.map((question) => ({
          question_id: question.question_id,
          answer: "",
        }))
      );

      setMessage("Interview questions generated successfully!");
    } catch (err: unknown) {
      console.error("Generate Interview Error:", err);

      const apiError = err as {
        response?: {
          data?: {
            detail?: string;
          };
        };
      };

      setError(
        apiError.response?.data?.detail ||
          "Failed to generate interview. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // 11. Update answer manually
  const handleAnswerChange = (
    questionId: number,
    value: string
  ) => {
    setAnswers((previous) =>
      previous.map((item) =>
        item.question_id === questionId
          ? { ...item, answer: value }
          : item
      )
    );
  };

  // 12. Start or stop microphone
  const handleVoiceAnswer = () => {
    if (!currentQuestion || loading) return;

    if (isListening) {
      stopListening();
      return;
    }

    stopSpeaking();

    const questionId = currentQuestion.question_id;

    setError("");

    startListening((spokenText) => {
      setAnswers((previous) =>
        previous.map((item) =>
          item.question_id === questionId
            ? {
                ...item,
                answer: item.answer
                  ? `${item.answer} ${spokenText}`
                  : spokenText,
              }
            : item
        )
      );
    });
  };

  // 13. Listen to question again
  const handleListenQuestion = () => {
    if (!currentQuestion || isListening) return;

    stopSpeaking();
    speak(currentQuestion.question);
  };

  // 14. Previous question
  const handlePreviousQuestion = () => {
    if (isListening || loading) return;

    stopSpeaking();
    setError("");

    setCurrentQuestionIndex((previous) =>
      Math.max(0, previous - 1)
    );
  };

  // 15. Next question
  const handleNextQuestion = () => {
    if (!currentQuestion || isListening || loading) return;

    if (!currentAnswer.trim()) {
      setError("Please answer this question before continuing.");
      return;
    }

    stopSpeaking();
    setError("");

    setCurrentQuestionIndex((previous) => previous + 1);
  };

  // 16. Submit interview and save progress
  const handleSubmitInterview = async () => {
    if (!interview || loading || isListening) return;

    const unanswered = answers.some(
      (item) => !item.answer.trim()
    );

    if (unanswered) {
      setError("Please answer all interview questions.");
      return;
    }

    stopSpeaking();

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await submitInterview({
        interview_id: interview.interview_id,
        answers,
      });

      // Display evaluation result
      setEvaluation(response);
      setMessage("Interview evaluated successfully!");

      // Save interview progress separately
      try {
        await saveInterviewProgress(
          formData.topic.trim(),
          response.score,
          response.total_questions,
          response.percentage
        );

        console.log("Interview progress saved successfully!");
      } catch (progressError) {
        console.error(
          "Interview Progress Save Error:",
          progressError
        );

        setError(
          "Interview evaluated successfully, but progress could not be saved."
        );
      }
    } catch (err: unknown) {
      console.error("Submit Interview Error:", err);

      const apiError = err as {
        response?: {
          data?: {
            detail?: string;
          };
        };
      };

      setError(
        apiError.response?.data?.detail ||
          "Failed to submit interview. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // 17. Listen to feedback
  const handleListenFeedback = (
    strengths: string,
    improvements: string,
    suggestedAnswer: string
  ) => {
    stopSpeaking();

    speak(
      `Strengths: ${strengths}. Areas for improvement: ${improvements}. Suggested answer: ${suggestedAnswer}.`
    );
  };

  // 18. Reset interview
  const handleReset = () => {
    if (!interview) return;

    stopListening();
    stopSpeaking();

    setCurrentQuestionIndex(0);

    setAnswers(
      interview.questions.map((question) => ({
        question_id: question.question_id,
        answer: "",
      }))
    );

    setEvaluation(null);
    setError("");
    setMessage("Interview answers have been reset.");
  };

  // 19. Generate new questions
  const handleGenerateNewQuestions = async () => {
    await handleGenerateInterview();
  };

  // 20. Change interview settings
  const handleChangeSettings = () => {
    stopListening();
    stopSpeaking();

    setInterview(null);
    setAnswers([]);
    setEvaluation(null);
    setCurrentQuestionIndex(0);
    setError("");
    setMessage("");
  };

  return (
    <div className="mock-interview-container">

      {/* Header */}
      <div className="mock-interview-header">
        <h1>AI Mock Interview</h1>

        <p>
          Practise interview questions with AI. Listen to the
          questions and answer using your microphone or keyboard.
        </p>
      </div>

      {/* Interview Settings */}
      {!interview && (
        <div className="interview-form">
          <h2>Interview Settings</h2>

          <div className="form-group">
            <label>Career Goal</label>

            <input
              type="text"
              name="career_goal"
              value={formData.career_goal}
              onChange={handleChange}
              placeholder="Enter your career goal"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Interview Topic</label>

            <input
              type="text"
              name="topic"
              value={formData.topic}
              onChange={handleChange}
              placeholder="Enter interview topic"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Experience Level</label>

            <select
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

          <div className="form-group">
            <label>Number of Questions</label>

            <select
              name="number_of_questions"
              value={formData.number_of_questions}
              onChange={handleChange}
              disabled={loading}
            >
              <option value={5}>5 Questions</option>
              <option value={10}>10 Questions</option>
              <option value={15}>15 Questions</option>
              <option value={20}>20 Questions</option>
            </select>
          </div>

          <button
            type="button"
            className="primary-btn"
            onClick={handleGenerateInterview}
            disabled={loading}
          >
            {loading ? "Generating..." : "Generate Interview"}
          </button>
        </div>
      )}

      {/* Messages */}
      {message && (
        <div className="success-message">{message}</div>
      )}

      {error && (
        <div className="error-message">{error}</div>
      )}

      {speechError && (
        <div className="error-message">{speechError}</div>
      )}

      {/* Interview Questions */}
      {interview && !evaluation && currentQuestion && (
        <div className="interview-questions">

          {/* Progress */}
          <div className="question-progress">
            <span>
              Question {currentQuestionIndex + 1} of{" "}
              {interview.questions.length}
            </span>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${
                    ((currentQuestionIndex + 1) /
                      interview.questions.length) *
                    100
                  }%`,
                }}
              />
            </div>
          </div>

          {/* Question Card */}
          <div className="question-card">
            <div className="ai-interviewer-label">
              <span className="ai-avatar">AI</span>
              <span>AI Interviewer</span>
            </div>

            <h3>
              Question {currentQuestionIndex + 1}
            </h3>

            <p className="interview-question-text">
              {currentQuestion.question}
            </p>

            <button
              type="button"
              className="voice-control-button"
              onClick={handleListenQuestion}
              disabled={isListening}
            >
              🔊 Listen Again
            </button>
          </div>

          {/* Voice Panel */}
          <div className="voice-interview-panel">
            <div className="voice-panel-heading">
              <h3>Your Voice Answer</h3>

              <span className="voice-live-indicator">
                {isListening ? "RECORDING" : "VOICE MODE"}
              </span>
            </div>

            <p>
              Click the microphone and speak your answer naturally.
            </p>

            <div className="voice-mic-wrapper">
              <button
                type="button"
                className={`voice-mic-button ${
                  isListening ? "listening" : ""
                }`}
                onClick={handleVoiceAnswer}
                disabled={loading}
                aria-label={
                  isListening ? "Stop recording" : "Start recording"
                }
                title={
                  isListening ? "Stop recording" : "Start speaking"
                }
              >
                {isListening ? (
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <rect
                      x="6"
                      y="6"
                      width="12"
                      height="12"
                      rx="2"
                    />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect
                      x="9"
                      y="2"
                      width="6"
                      height="13"
                      rx="3"
                    />
                    <path d="M5 10v2a7 7 0 0 0 14 0v-2" />
                    <path d="M12 19v3M8 22h8" />
                  </svg>
                )}
              </button>
            </div>

            <div className="voice-status-text">
              {isListening
                ? "Listening... Speak your answer."
                : "Tap the microphone to start speaking."}
            </div>

            {isListening && (
              <div className="voice-wave">
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
            )}

            <div className="voice-control-row">
              <button
                type="button"
                className="voice-control-button"
                onClick={stopSpeaking}
              >
                Stop AI Voice
              </button>
            </div>
          </div>

          {/* Answer Textarea */}
          <div className="answer-section">
            <label htmlFor="interview-answer">
              Your Answer
            </label>

            <p className="answer-hint">
              Your spoken answer appears here. You can also type or edit it.
            </p>

            <textarea
              id="interview-answer"
              className="voice-answer-box"
              value={currentAnswer}
              onChange={(event) =>
                handleAnswerChange(
                  currentQuestion.question_id,
                  event.target.value
                )
              }
              placeholder="Your answer will appear here..."
              rows={6}
              disabled={loading}
            />
          </div>

          {/* Question Navigation */}
          <div className="interview-actions">
            <button
              type="button"
              className="secondary-btn"
              onClick={handlePreviousQuestion}
              disabled={
                currentQuestionIndex === 0 ||
                isListening ||
                loading
              }
            >
              Previous Question
            </button>

            {currentQuestionIndex <
            interview.questions.length - 1 ? (
              <button
                type="button"
                className="primary-btn"
                onClick={handleNextQuestion}
                disabled={isListening || loading}
              >
                Next Question
              </button>
            ) : (
              <button
                type="button"
                className="primary-btn"
                onClick={handleSubmitInterview}
                disabled={loading || isListening}
              >
                {loading ? "Evaluating..." : "Submit Interview"}
              </button>
            )}
          </div>

          {/* Extra Actions */}
          <div className="interview-extra-actions">
            <button
              type="button"
              className="secondary-btn"
              onClick={handleReset}
              disabled={loading || isListening}
            >
              Reset Interview
            </button>

            <button
              type="button"
              className="secondary-btn"
              onClick={handleGenerateNewQuestions}
              disabled={loading || isListening}
            >
              Generate New Questions
            </button>

            <button
              type="button"
              className="secondary-btn"
              onClick={handleChangeSettings}
              disabled={loading || isListening}
            >
              Change Interview Settings
            </button>
          </div>
        </div>
      )}

      {/* Evaluation Results */}
      {evaluation && (
        <div className="evaluation-section">
          <h2>Interview Evaluation Results</h2>

          <div className="score-card">
            <h3>Overall Score</h3>

            <div className="score-value">
              {evaluation.score}/10
            </div>

            <p>Percentage: {evaluation.percentage}%</p>

            <p>
              Total Questions: {evaluation.total_questions}
            </p>

            <button
              type="button"
              className="voice-control-button"
              onClick={() =>
                speak(
                  `Your overall interview score is ${evaluation.score} out of 10. Your percentage is ${evaluation.percentage} percent.`
                )
              }
            >
              🔊 Listen to Overall Score
            </button>
          </div>

          {/* Individual Question Feedback */}
          {evaluation.results.map((result, index) => (
            <div
              className="result-card"
              key={result.question_id}
            >
              <h3>Question {index + 1}</h3>

              <p>
                <strong>Question:</strong> {result.question}
              </p>

              <p>
                <strong>Your Answer:</strong>{" "}
                {result.selected_answer}
              </p>

              <p className="result-score">
                Score: {result.score}/10
              </p>

              <div className="feedback-box">
                <h4>Strengths</h4>
                <p>{result.strengths}</p>
              </div>

              <div className="feedback-box">
                <h4>Areas for Improvement</h4>
                <p>{result.improvements}</p>
              </div>

              <div className="feedback-box suggested-answer">
                <h4>Suggested Answer</h4>
                <p>{result.suggested_answer}</p>
              </div>

              <div className="voice-control-row">
                <button
                  type="button"
                  className="voice-control-button"
                  onClick={() =>
                    handleListenFeedback(
                      result.strengths,
                      result.improvements,
                      result.suggested_answer
                    )
                  }
                >
                  🔊 Listen to Feedback
                </button>

                <button
                  type="button"
                  className="voice-control-button"
                  onClick={() => {
                    stopSpeaking();
                    speak(result.suggested_answer);
                  }}
                >
                  🔊 Listen to Suggested Answer
                </button>
              </div>
            </div>
          ))}

          {/* Evaluation Actions */}
          <div className="interview-actions">
            <button
              type="button"
              className="secondary-btn"
              onClick={stopSpeaking}
            >
              Stop Voice
            </button>

            <button
              type="button"
              className="primary-btn"
              onClick={handleReset}
            >
              Reset Interview
            </button>

            <button
              type="button"
              className="secondary-btn"
              onClick={handleGenerateNewQuestions}
              disabled={loading}
            >
              Generate New Questions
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
