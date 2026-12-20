
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  generateLearningPlan,
  downloadLearningPlanPDF,
  type LearningRequest,
} from "../services/api";

import ChatAssistant from "../components/ChatAssistant";
import DailyLesson from "../components/DailyLesson";
import WeeklyQuiz from "../components/WeeklyQuiz";

import "./Home.css";

function Home() {
  const [formData, setFormData] = useState<LearningRequest>({
    career_goal: "",
    experience: "",
    skills: "",
    duration: 7,
  });

  const [learningPlan, setLearningPlan] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [copyMessage, setCopyMessage] = useState("");
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfMessage, setPdfMessage] = useState("");

  // ==========================================
  // 1. HANDLE FORM INPUT CHANGES
  // ==========================================

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: name === "duration" ? Number(value) : value,
    }));
  };

  // ==========================================
  // 2. GENERATE LEARNING PLAN
  // ==========================================

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");
    setLearningPlan("");
    setCopyMessage("");
    setPdfMessage("");

    try {
      const response = await generateLearningPlan(formData);

      console.log("Learning Plan Response:", response);

      if (
        typeof response.learning_plan !== "string" ||
        !response.learning_plan.trim()
      ) {
        throw new Error("AI returned an empty learning plan.");
      }

      setMessage(
        response.message || "Learning plan generated successfully!"
      );

      setLearningPlan(response.learning_plan);

    } catch (err) {
      console.error("Learning Plan Error:", err);

      setError(
        "Failed to generate learning plan. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 3. COPY LEARNING ROADMAP
  // ==========================================

  const handleCopyRoadmap = async () => {
    if (!learningPlan.trim()) {
      setCopyMessage("No learning roadmap available.");
      return;
    }

    try {
      await navigator.clipboard.writeText(learningPlan);

      setCopyMessage(
        "Learning roadmap copied successfully!"
      );

    } catch (err) {
      console.error("Copy Error:", err);

      setCopyMessage(
        "Unable to copy roadmap. Please try again."
      );
    }
  };

  // ==========================================
  // 4. DOWNLOAD LEARNING PLAN AS PDF
  // ==========================================

  const handleDownloadPDF = async () => {
    if (!learningPlan.trim()) {
      setPdfMessage("Please generate a learning plan first.");
      return;
    }

    setPdfLoading(true);
    setPdfMessage("");

    try {
      await downloadLearningPlanPDF({
        learning_plan: learningPlan,
        career_goal: formData.career_goal,
        duration: formData.duration,
        experience: formData.experience,
      });

      setPdfMessage("PDF downloaded successfully!");

    } catch (err) {
      console.error("PDF Download Error:", err);

      setPdfMessage(
        err instanceof Error
          ? err.message
          : "Unable to download PDF. Please try again."
      );

    } finally {
      setPdfLoading(false);
    }
  };

  // ==========================================
  // 5. USER INTERFACE
  // ==========================================

  return (
    <div className="home-container">

      <h1>AI Personal Learning & Career Coach</h1>

      <p>
        Generate your personalized AI-powered learning roadmap.
      </p>

      {/* Learning Plan Form */}

      <form onSubmit={handleSubmit}>

        <label>Career Goal</label>

        <input
          type="text"
          name="career_goal"
          value={formData.career_goal}
          onChange={handleChange}
          placeholder="Example: Python Full Stack Developer"
          required
        />

        <label>Experience</label>

        <input
          type="text"
          name="experience"
          value={formData.experience}
          onChange={handleChange}
          placeholder="Example: Beginner"
          required
        />

        <label>Current Skills</label>

        <textarea
          name="skills"
          value={formData.skills}
          onChange={handleChange}
          placeholder="Example: HTML, CSS, JavaScript, Python"
          required
        />

        <label>Duration (Days)</label>

        <input
          type="number"
          name="duration"
          min="1"
          max="365"
          value={formData.duration}
          onChange={handleChange}
          required
        />

        <button
          type="submit"
          disabled={loading || pdfLoading}
        >
          {loading
            ? "Generating..."
            : "Generate Learning Plan"}
        </button>

      </form>

      {/* Error Message */}

      {error && (
        <p className="error">{error}</p>
      )}

      {/* Success Message */}

      {message && (
        <h3>{message}</h3>
      )}

      {/* Generated Learning Plan */}

      {learningPlan && (
        <>

          <div className="learning-plan">

            <div className="roadmap-header">

              <h2>Your Personalized Learning Plan</h2>

              <div className="roadmap-actions">

                {/* Copy Button */}

                <button
                  type="button"
                  className="copy-button"
                  onClick={handleCopyRoadmap}
                  disabled={pdfLoading}
                >
                  Copy Roadmap
                </button>

                {/* PDF Download Button */}

                <button
                  type="button"
                  className="download-button"
                  onClick={handleDownloadPDF}
                  disabled={pdfLoading}
                >
                  {pdfLoading
                    ? "Generating PDF..."
                    : "Download PDF"}
                </button>

              </div>

            </div>

            {copyMessage && (
              <p className="copy-message">
                {copyMessage}
              </p>
            )}

            {pdfMessage && (
              <p className="pdf-message">
                {pdfMessage}
              </p>
            )}

            {/* Markdown Display */}

            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {learningPlan}
            </ReactMarkdown>

          </div>

          {/* AI Learning Assistant */}

          <div className="chat-assistant-section">

            <h2>AI Learning Assistant</h2>

            <p>
              Ask questions about your generated learning roadmap.
            </p>

            <ChatAssistant
              learningContext={learningPlan}
            />

          </div>

          {/* Daily Learning Lessons */}

          <div className="daily-lesson-section">

            <DailyLesson
              careerGoal={formData.career_goal}
              learningContext={learningPlan}
            />

          </div>

        </>
      )}

      {/* AI WEEKLY QUIZ */}

      <div className="weekly-quiz-section">

        <WeeklyQuiz />

      </div>

    </div>
  );
}

export default Home;
