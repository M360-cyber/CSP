import React, { useEffect, useState } from "react";
import API from "../services/api";

function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    API.get("/progress/leaderboard")
      .then((response) => {
        if (response.data.success) {
          setLeaderboard(response.data.leaderboard || []);
        }
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Unable to load leaderboard.");
      })
      .finally(() => setLoading(false));
  }, []);

  const medals = ["🥇", "🥈", "🥉"];

  return (
    <div className="container py-4" style={{ maxWidth: "700px" }}>
      <h3 className="fw-bold mb-1">🏆 Class Leaderboard</h3>
      <p className="text-muted mb-4">
        Ranked by average quiz score across the Learning Center.
      </p>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      ) : leaderboard.length === 0 ? (
        <div className="alert alert-info">
          No quiz results yet — be the first to complete a lesson in the Learning Center!
        </div>
      ) : (
        <div className="card shadow-sm">
          <div className="list-group list-group-flush">
            {leaderboard.map((entry, index) => (
              <div
                key={index}
                className="list-group-item d-flex justify-content-between align-items-center py-3"
              >
                <div className="d-flex align-items-center gap-3">
                  <span style={{ fontSize: "20px", width: "32px", textAlign: "center" }}>
                    {medals[index] || `#${index + 1}`}
                  </span>
                  <span className="fw-bold">{entry.name}</span>
                </div>
                <div className="text-end">
                  <span className="badge bg-primary me-2">{entry.averageScore}% avg</span>
                  <span className="badge bg-secondary">{entry.topicsCompleted}/7 lessons</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Leaderboard;