
import {
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  downloadLearningPlanPDF,
  generateLearningPlan,
} from "../services/api";

import ChatAssistant from "../components/ChatAssistant";
import DailyLesson from "../components/DailyLesson";
import WeeklyQuiz from "../components/WeeklyQuiz";
import MockInterview from "../components/MockInterview";
import ProgressDashboard from "../components/ProgressDashboard";

import "./Home.css";

// ==========================================
// 1. TYPES
// ==========================================

interface LearningRequest {
  career_goal: string;
  experience: string;
  skills: string;
  duration: number;
}

// ==========================================
// 2. HOME COMPONENT
// ==========================================

function Home() {
  // Learning roadmap form state
  const [formData, setFormData] = useState<LearningRequest>({
    career_goal: "",
    experience: "",
    skills: "",
    duration: 7,
  });

  // Learning plan state
  const [learningPlan, setLearningPlan] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Copy and PDF state
  const [copyMessage, setCopyMessage] = useState("");
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfMessage, setPdfMessage] = useState("");

  // ==========================================
  // 3. HANDLE FORM CHANGES
  // ==========================================

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: name === "duration" ? Number(value) : value,
    }));
  };

  // ==========================================
  // 4. GENERATE LEARNING PLAN
  // ==========================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");
    setLearningPlan("");
    setCopyMessage("");
    setPdfMessage("");

    try {
      const response = await generateLearningPlan({
        career_goal: formData.career_goal,
        experience: formData.experience,
        skills: formData.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
        duration: formData.duration,
      });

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
    } catch (err: unknown) {
      console.error("Learning Plan Error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to generate learning plan. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 5. COPY LEARNING ROADMAP
  // ==========================================

  const handleCopyRoadmap = async () => {
    if (!learningPlan.trim()) {
      setCopyMessage("No learning roadmap available.");
      return;
    }

    try {
      await navigator.clipboard.writeText(learningPlan);
      setCopyMessage("Learning roadmap copied successfully!");
    } catch (err) {
      console.error("Copy Error:", err);
      setCopyMessage("Unable to copy roadmap. Please try again.");
    }
  };

  // ==========================================
  // 6. DOWNLOAD PDF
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
    } catch (err: unknown) {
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
  // 7. UI
  // ==========================================

  return (
    <div className="home-container">

      {/* Application Header */}
      <h1>AI Personal Learning & Career Coach</h1>

      <p>
        Generate your personalized AI-powered learning roadmap.
      </p>

      {/* Learning Roadmap Form */}
      <form onSubmit={handleSubmit}>

        <label htmlFor="career_goal">Career Goal</label>

        <input
          id="career_goal"
          type="text"
          name="career_goal"
          value={formData.career_goal}
          onChange={handleChange}
          placeholder="Example: Python Full Stack Developer"
          required
        />

        <label htmlFor="experience">Experience</label>

        <select
          id="experience"
          name="experience"
          value={formData.experience}
          onChange={handleChange}
          required
        >
          <option value="">Select Experience</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>

        <label htmlFor="skills">Current Skills</label>

        <textarea
          id="skills"
          name="skills"
          value={formData.skills}
          onChange={handleChange}
          placeholder="Example: HTML, CSS, JavaScript, Python"
          required
        />

        <label htmlFor="duration">Duration (Days)</label>

        <input
          id="duration"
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
          {loading ? "Generating..." : "Generate Learning Plan"}
        </button>

      </form>

      {/* Error Message */}
      {error && <p className="error">{error}</p>}

      {/* Success Message */}
      {message && <h3>{message}</h3>}

      {/* Generated Learning Plan */}
      {learningPlan && (
        <>

          <div className="learning-plan">

            <div className="roadmap-header">

              <h2>Your Personalized Learning Plan</h2>

              <div className="roadmap-actions">

                <button
                  type="button"
                  className="copy-button"
                  onClick={handleCopyRoadmap}
                  disabled={pdfLoading}
                >
                  Copy Roadmap
                </button>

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
              <p className="copy-message">{copyMessage}</p>
            )}

            {pdfMessage && (
              <p className="pdf-message">{pdfMessage}</p>
            )}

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

            <ChatAssistant learningContext={learningPlan} />

          </div>

          {/* Daily Lessons */}
          <div className="daily-lesson-section">

            <DailyLesson
              careerGoal={formData.career_goal}
              learningContext={learningPlan}
            />

          </div>

        </>
      )}

      {/* Weekly Quiz - Rendered once */}
      <div className="weekly-quiz-section">
        <WeeklyQuiz />
      </div>

      {/* AI Mock Interview - Rendered once */}
      <div className="mock-interview-section">
        <MockInterview />
      </div>

      {/* Learning Progress Dashboard - Rendered once */}
      <div className="progress-dashboard-section">
        <ProgressDashboard />
      </div>

    </div>
  );
}

export default Home;
