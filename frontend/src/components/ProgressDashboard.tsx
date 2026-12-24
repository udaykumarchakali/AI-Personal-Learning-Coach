
import { useCallback, useEffect, useState } from "react";
import {
  getProgress,
  type ProgressResponse,
} from "../services/api";

import "./ProgressDashboard.css";

function ProgressDashboard() {
  const [progress, setProgress] = useState<ProgressResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch progress from the backend
  const loadProgress = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getProgress();
      setProgress(response);
    } catch (err) {
      console.error("Progress Error:", err);
      setError("Unable to load progress. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load progress when the component first renders
  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  // Loading state
  if (loading) {
    return (
      <div className="progress-message">
        <p>Loading your learning progress...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="progress-message">
        <p>{error}</p>
        <button onClick={loadProgress}>
          Try Again
        </button>
      </div>
    );
  }

  // No progress data
  if (!progress) {
    return (
      <div className="progress-message">
        <p>No progress data available.</p>
        <button onClick={loadProgress}>
          Refresh Progress
        </button>
      </div>
    );
  }

  return (
    <section className="progress-dashboard">

      {/* Dashboard Header */}
      <div className="progress-dashboard-header">
        <div>
          <h2>My Learning Progress</h2>
          <p>
            Track your learning activities and performance.
          </p>
        </div>

        <button
          onClick={loadProgress}
          disabled={loading}
        >
          Refresh Progress
        </button>
      </div>

      {/* Progress Summary Cards */}
      <div className="progress-cards">

        {/* Lessons Card */}
        <div className="progress-card">
          <h3>Lessons Completed</h3>
          <strong>
            {progress.total_lessons_completed}
          </strong>
        </div>

        {/* Quiz Card */}
        <div className="progress-card">
          <h3>Quizzes Attempted</h3>
          <strong>
            {progress.total_quizzes_attempted}
          </strong>
          <p>
            Average: {progress.average_quiz_percentage}%
          </p>
        </div>

        {/* Interview Card */}
        <div className="progress-card">
          <h3>Interviews Completed</h3>
          <strong>
            {progress.total_interviews_completed}
          </strong>
          <p>
            Average: {progress.average_interview_percentage}%
          </p>
        </div>

      </div>

      {/* Recent Activities */}
      <div className="progress-history">
        <h3>Recent Activities</h3>

        {progress.recent_activities.length === 0 ? (
          <p>
            No activities recorded yet. Start learning!
          </p>
        ) : (
          progress.recent_activities.map((activity) => (
            <div
              className="progress-activity"
              key={activity.id}
            >
              <div>
                <strong>{activity.title}</strong>

                <p>
                  {activity.activity_type.toUpperCase()}
                  {" · "}
                  {new Date(
                    activity.created_at.endsWith("Z")
                      ? activity.created_at
                      : `${activity.created_at.replace(" ", "T")}Z`
                  ).toLocaleString()}
                </p>
              </div>

              {activity.percentage !== null && (
                <strong>
                  {activity.percentage}%
                </strong>
              )}
            </div>
          ))
        )}
      </div>

    </section>
  );
}

export default ProgressDashboard;
