
import { useCallback, useEffect, useState } from "react";

import {
  getProgress,
  type ProgressResponse,
} from "../services/api";

import "./ProgressDashboard.css";

function ProgressDashboard() {
  // ==========================================
  // STATE MANAGEMENT
  // ==========================================

  const [progress, setProgress] = useState<ProgressResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  // ==========================================
  // LOAD PROGRESS FROM BACKEND
  // ==========================================

  const loadProgress = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      setError("");

      const response: ProgressResponse = await getProgress();

      setProgress(response);
    } catch (err: unknown) {
      console.error("Progress Error:", err);

      setError("Unable to load progress. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

// ==========================================
// LOAD PROGRESS WHEN COMPONENT MOUNTS
// ==========================================

useEffect(() => {
  let isMounted = true;

  const fetchProgress = async () => {
    try {
      const response = await getProgress();

      if (isMounted) {
        setProgress(response);
        setError("");
      }
    } catch (err) {
      console.error("Progress Error:", err);

      if (isMounted) {
        setError("Unable to load progress. Please try again.");
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  };

  void fetchProgress();

  return () => {
    isMounted = false;
  };
}, []);

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (loading && !progress) {
    return (
      <div className="progress-message">
        <p>Loading your learning progress...</p>
      </div>
    );
  }

  // ==========================================
  // ERROR STATE
  // ==========================================

  if (error && !progress) {
    return (
      <div className="progress-message">
        <p>{error}</p>

        <button
          type="button"
          onClick={loadProgress}
          disabled={loading}
        >
          {loading ? "Loading..." : "Try Again"}
        </button>
      </div>
    );
  }

  // ==========================================
  // NO PROGRESS DATA
  // ==========================================

  if (!progress) {
    return (
      <div className="progress-message">
        <p>No progress data available.</p>

        <button
          type="button"
          onClick={loadProgress}
          disabled={loading}
        >
          Refresh Progress
        </button>
      </div>
    );
  }

  // ==========================================
  // DASHBOARD UI
  // ==========================================

  return (
    <section className="progress-dashboard">

      {/* DASHBOARD HEADER */}

      <div className="progress-dashboard-header">
        <div>
          <h2>My Learning Progress</h2>

          <p>
            Track your learning activities and performance.
          </p>
        </div>

        <button
          type="button"
          onClick={loadProgress}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh Progress"}
        </button>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="progress-error">
          {error}
        </div>
      )}

      {/* PROGRESS SUMMARY CARDS */}

      <div className="progress-cards">

        {/* LESSONS COMPLETED */}

        <div className="progress-card">
          <h3>Lessons Completed</h3>

          <strong>
            {progress.total_lessons_completed}
          </strong>
        </div>

        {/* QUIZ SUMMARY */}

        <div className="progress-card">
          <h3>Quizzes Attempted</h3>

          <strong>
            {progress.total_quizzes_attempted}
          </strong>

          <p>
            Average: {progress.average_quiz_percentage}%
          </p>
        </div>

        {/* INTERVIEW SUMMARY */}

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

      {/* RECENT ACTIVITIES */}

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
