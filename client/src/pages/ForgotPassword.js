import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

function getStrength(password) {
  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  const passedCount = Object.values(checks).filter(Boolean).length;

  let label = "";
  let color = "#e2e8f0";
  let percent = 0;

  if (password.length > 0) {
    if (passedCount <= 2) { label = "Weak"; color = "#ff5c5c"; percent = 30; }
    else if (passedCount === 3) { label = "Fair"; color = "#ff8c42"; percent = 55; }
    else if (passedCount === 4) { label = "Good"; color = "#ffd166"; percent = 75; }
    else { label = "Strong"; color = "#3ddc84"; percent = 100; }
  }

  return { checks, passedCount, label, color, percent };
}

function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const strength = useMemo(() => getStrength(password), [password]);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
  const isStrongEnough = strength.passedCount >= 4; // require "Good" or "Strong"
  const canSubmit = email.trim().length > 0 && isStrongEnough && passwordsMatch;

  const requirementRow = (label, passed) => (
    <div className={`small d-flex align-items-center gap-2 ${passed ? "text-success" : "text-muted"}`}>
      <span>{passed ? "✅" : "⬜"}</span>
      <span>{label}</span>
    </div>
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!isStrongEnough) {
      setError("Please choose a stronger password before continuing.");
      return;
    }
    if (!passwordsMatch) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const response = await API.post("/auth/forgot-password", { email, password });
      setMessage(response.data.message);
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to reset password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card shadow p-4">
            <h2 className="text-center mb-1">🔑 Reset Your Password</h2>
            <p className="text-muted text-center mb-4">
              Enter your account email and choose a new password.
            </p>

            {message && <div className="alert alert-success">{message} Redirecting to login...</div>}
            {error && <div className="alert alert-danger">{error}</div>}

            {!message && (
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your account email"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">New Password</label>
                  <div className="input-group">
                    <input
                      type={showPassword ? "text" : "password"}
                      className="form-control"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter a new password"
                      required
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setShowPassword((s) => !s)}
                      tabIndex={-1}
                    >
                      {showPassword ? "🙈" : "👁️"}
                    </button>
                  </div>

                  {password.length > 0 && (
                    <div className="mt-2">
                      <div style={{ height: "6px", borderRadius: "4px", background: "#e2e8f0", overflow: "hidden" }}>
                        <div
                          style={{
                            height: "100%",
                            width: `${strength.percent}%`,
                            background: strength.color,
                            transition: "width 0.3s ease, background 0.3s ease",
                          }}
                        />
                      </div>
                      <div className="small mt-1 fw-bold" style={{ color: strength.color }}>
                        {strength.label}
                      </div>
                    </div>
                  )}

                  <div className="mt-2 p-2" style={{ background: "#f8fafc", borderRadius: "8px" }}>
                    {requirementRow("At least 8 characters", strength.checks.length)}
                    {requirementRow("An uppercase letter (A-Z)", strength.checks.upper)}
                    {requirementRow("A lowercase letter (a-z)", strength.checks.lower)}
                    {requirementRow("A number (0-9)", strength.checks.number)}
                    {requirementRow("A special character (!@#$...)", strength.checks.special)}
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Confirm New Password</label>
                  <input
                    type={showPassword ? "text" : "password"}
                    className={`form-control ${confirmPassword.length > 0 ? (passwordsMatch ? "is-valid" : "is-invalid") : ""}`}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                    required
                  />
                  {confirmPassword.length > 0 && !passwordsMatch && (
                    <div className="invalid-feedback">Passwords do not match.</div>
                  )}
                </div>

                <button type="submit" className="btn btn-primary w-100" disabled={loading || !canSubmit}>
                  {loading ? "Resetting..." : "Reset Password"}
                </button>
              </form>
            )}

            <p className="text-center mt-4 mb-0">
              <Link to="/login">Back to Login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;