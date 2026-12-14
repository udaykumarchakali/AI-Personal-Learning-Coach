
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  generateLearningPlan,
  downloadLearningPlanPDF,
  type LearningRequest,
} from "../services/api";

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

  // Handle form input changes
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: name === "duration" ? Number(value) : value,
    }));
  };

  // Generate learning plan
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

      console.log("FastAPI Response:", response);

      setMessage(response.message);
      setLearningPlan(response.learning_plan);

    } catch (err) {
      console.error("API Error:", err);
      setError("Failed to generate learning plan. Please try again.");

    } finally {
      setLoading(false);
    }
  };

  // Copy learning roadmap
  const handleCopyRoadmap = async () => {
    try {
      await navigator.clipboard.writeText(learningPlan);

      setCopyMessage("Learning roadmap copied successfully!");

    } catch (err) {
      console.error("Copy Error:", err);
      setCopyMessage("Unable to copy roadmap. Please try again.");
    }
  };

  // Download learning roadmap as PDF
  const handleDownloadPDF = async () => {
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
      setPdfMessage("Unable to download PDF. Please try again.");

    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <div className="home-container">

      <h1>AI Personal Learning & Career Coach</h1>

      <p>
        Generate your personalized AI-powered learning roadmap.
      </p>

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

        <button type="submit" disabled={loading}>
          {loading ? "Generating..." : "Generate Learning Plan"}
        </button>

      </form>

      {error && <p className="error">{error}</p>}

      {message && <h3>{message}</h3>}

      {learningPlan && (
        <div className="learning-plan">

          <div className="roadmap-header">
            <h2>Your Personalized Learning Plan</h2>

            <div className="roadmap-actions">

              <button
                type="button"
                className="copy-button"
                onClick={handleCopyRoadmap}
              >
                Copy Roadmap
              </button>

              <button
                type="button"
                className="download-button"
                onClick={handleDownloadPDF}
                disabled={pdfLoading}
              >
                {pdfLoading ? "Generating PDF..." : "Download PDF"}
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
      )}

    </div>
  );
}

export default Home;
