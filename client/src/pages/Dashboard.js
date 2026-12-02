import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

function Dashboard() {
  const navigate = useNavigate();

  const [progress, setProgress] = useState(null);

  useEffect(() => {
    API.get("/progress/me")
      .then((response) => {
        if (response.data.success) {
          setProgress(response.data);
        }
      })
      .catch((err) => {
        console.error("Unable to load progress:", err);
      });
  }, []);

  // =====================================================
  // Get logged-in user safely
  // =====================================================

  let user = null;

  try {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      user = JSON.parse(storedUser);
    }
  } catch (error) {
    console.error("Unable to read user data:", error);
  }

  // =====================================================
  // Login check
  // =====================================================

  if (!user) {
    return (
      <div className="container mt-5 mb-5">
        <div className="card shadow text-center p-5">

          <h2 className="fw-bold">
            Login Required
          </h2>

          <p className="text-muted">
            Please login to access the Secure Campus Network dashboard.
          </p>

          <div>
            <Link
              to="/login"
              className="btn btn-primary"
            >
              Go to Login
            </Link>
          </div>

        </div>
      </div>
    );
  }

  // =====================================================
  // User role
  // =====================================================

  const role = String(user.role || "student").toLowerCase();

  // =====================================================
  // Logout
  // =====================================================

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  // =====================================================
  // Reusable Dashboard Card
  // =====================================================

  const DashboardCard = ({
    icon,
    title,
    description,
    path,
    buttonText,
    buttonClass = "btn-primary",
  }) => {
    return (
      <div className="col-md-6 col-lg-4">

        <div
          className="card shadow-sm border-0 h-100 p-4 text-center"
          style={{
            transition: "0.2s",
          }}
        >

          <div
            className="mb-3"
            style={{
              fontSize: "48px",
            }}
          >
            {icon}
          </div>

          <h4 className="fw-bold">
            {title}
          </h4>

          <p className="text-muted">
            {description}
          </p>

          <div className="mt-auto">

            <Link
              to={path}
              className={`btn ${buttonClass}`}
            >
              {buttonText}
            </Link>

          </div>

        </div>

      </div>
    );
  };

  return (
    <div
      className="container-fluid py-4"
      style={{
        minHeight: "100vh",
        background: "#f8fafc",
      }}
    >

      <div className="container">

        {/* =====================================================
            WELCOME SECTION
        ====================================================== */}

        <div className="card shadow-lg bg-primary text-white border-0 mb-5">

          <div className="card-body p-4">

            <div className="row align-items-center">

              <div className="col-md-8">

                <h2 className="fw-bold">
                  Welcome, {user.name || "User"}!
                </h2>

                <p className="mb-1">
                  <strong>Email:</strong>{" "}
                  {user.email || "Not available"}
                </p>

                <p className="mb-0">

                  <strong>Role:</strong>{" "}

                  <span className="badge bg-light text-primary text-uppercase">
                    {role}
                  </span>

                </p>

              </div>

              <div className="col-md-4 text-md-end mt-3 mt-md-0">

                <div
                  className="d-inline-flex align-items-center justify-content-center rounded-circle bg-white"
                  style={{
                    width: "90px",
                    height: "90px",
                    fontSize: "42px",
                  }}
                >
                  {role === "admin" ? "🛡️" : "🎓"}
                </div>

              </div>

            </div>

          </div>

        </div>


        {/* =====================================================
            DASHBOARD TITLE
        ====================================================== */}

        <div className="text-center mb-5">

          <h2 className="fw-bold">
            🌐 Secure Campus Network
          </h2>

          <p className="text-muted">
            {role === "admin"
              ? "Administrator Network Management Dashboard"
              : "Student Network Learning Dashboard"}
          </p>

        </div>


        {/* =====================================================
            ADMIN DASHBOARD
        ====================================================== */}

        {role === "admin" && (

          <>

            <div className="alert alert-danger shadow-sm">

              <strong>
                🛡️ Administrator Mode
              </strong>

              <br />

              You have access to network management,
              monitoring, devices, VLANs and testing.

            </div>


            <div className="row g-4 mt-2">

              <DashboardCard
                icon="🌐"
                title="3D Network Topology"
                description="Explore the interactive 3D campus network and visualize animated packet flow."
                path="/network-topology"
                buttonText="View 3D Network"
                buttonClass="btn-primary"
              />

              <DashboardCard
                icon="📚"
                title="Reference Models"
                description="Watch data get encapsulated and decapsulated through the OSI and TCP/IP layers, animated step by step."
                path="/reference-models"
                buttonText="View Animation"
                buttonClass="btn-primary"
              />

              <DashboardCard
                icon="💬"
                title="Campus Chat"
                description="Message students and other administrators live, in real time."
                path="/chat"
                buttonText="Open Chat"
                buttonClass="btn-success"
              />

              <DashboardCard
                icon="🎬"
                title="Protocol Animations"
                description="Animated demos of CSMA/CD, the Leaky Bucket algorithm, and the TCP three-way handshake."
                path="/protocol-animations"
                buttonText="Watch Animations"
                buttonClass="btn-primary"
              />

              <DashboardCard
                icon="🖥️"
                title="Network Devices"
                description="View and manage routers, switches, servers and PCs."
                path="/devices"
                buttonText="Manage Devices"
                buttonClass="btn-primary"
              />

              <DashboardCard
                icon="🔀"
                title="VLAN Management"
                description="Manage VLAN segmentation for Administration, Faculty, Students and Servers."
                path="/vlans"
                buttonText="Manage VLANs"
                buttonClass="btn-success"
              />

              <DashboardCard
                icon="📊"
                title="Network Monitoring"
                description="Monitor the current status of devices in the campus network."
                path="/monitoring"
                buttonText="Open Monitoring"
                buttonClass="btn-info"
              />

              <DashboardCard
                icon="📡"
                title="Network Tests"
                description="Review network connectivity tests and recorded results."
                path="/tests"
                buttonText="View Tests"
                buttonClass="btn-secondary"
              />

              <DashboardCard
                icon="🔧"
                title="Cisco Packet Tracer"
                description="Configure routers, switches, VLANs and IP addresses."
                path="/packet-tracer"
                buttonText="Open Lab"
                buttonClass="btn-dark"
              />

              <DashboardCard
                icon="🤖"
                title="Network Troubleshooter"
                description="Analyze common network problems and receive troubleshooting recommendations."
                path="/troubleshooting"
                buttonText="Troubleshoot"
                buttonClass="btn-warning"
              />

              <DashboardCard
                icon="👤"
                title="Profile"
                description="View your administrator account information."
                path="/profile"
                buttonText="View Profile"
                buttonClass="btn-outline-secondary"
              />

            </div>

          </>
        )}


        {/* =====================================================
            STUDENT DASHBOARD
        ====================================================== */}

        {role === "student" && (

          <>

            <div className="alert alert-success shadow-sm">

              <strong>
                🎓 Student Mode
              </strong>

              <br />

              Learn computer networking and explore the
              Secure Campus Network through interactive tools.

            </div>

            {progress && (
              <div className="card shadow-sm mt-3">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="fw-bold mb-0">📈 My Learning Progress</h6>
                    <Link to="/leaderboard" className="small">🏆 View Leaderboard</Link>
                  </div>

                  {progress.topicsCompleted === 0 ? (
                    <p className="text-muted small mb-0">
                      You haven't completed any quizzes yet — head to the
                      Learning Center to get started!
                    </p>
                  ) : (
                    <>
                      <div className="row text-center mb-3">
                        <div className="col-6">
                          <div className="fs-4 fw-bold text-primary">
                            {progress.topicsCompleted}/7
                          </div>
                          <div className="text-muted small">Lessons completed</div>
                        </div>
                        <div className="col-6">
                          <div className="fs-4 fw-bold text-success">
                            {progress.averageScore}%
                          </div>
                          <div className="text-muted small">Average score</div>
                        </div>
                      </div>

                      <div className="progress mb-3" style={{ height: "10px" }}>
                        <div
                          className="progress-bar bg-primary"
                          style={{ width: `${(progress.topicsCompleted / 7) * 100}%` }}
                        />
                      </div>

                      <div className="d-flex flex-wrap gap-2">
                        {progress.topics.map((t) => (
                          <span
                            key={t.topicId}
                            className={`badge ${t.percent >= 80 ? "bg-success" : t.percent >= 50 ? "bg-warning text-dark" : "bg-danger"}`}
                          >
                            {t.topicTitle}: {t.percent}%
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}


            <div className="row g-4 mt-2">

              <DashboardCard
                icon="📚"
                title="Network Learning"
                description="Learn networking concepts including routers, switches, IP addressing and VLANs."
                path="/learning"
                buttonText="Start Learning"
                buttonClass="btn-success"
              />

              <DashboardCard
                icon="🌐"
                title="3D Network Topology"
                description="Explore the campus network in 3D and visualize packet movement."
                path="/network-topology"
                buttonText="Explore Network"
                buttonClass="btn-primary"
              />

              <DashboardCard
                icon="📚"
                title="Reference Models"
                description="Watch how data travels through the OSI and TCP/IP layers with a step-by-step animation."
                path="/reference-models"
                buttonText="View Animation"
                buttonClass="btn-primary"
              />

              <DashboardCard
                icon="💬"
                title="Campus Chat"
                description="Chat live with your teacher and classmates in real time."
                path="/chat"
                buttonText="Open Chat"
                buttonClass="btn-success"
              />

              <DashboardCard
                icon="🎬"
                title="Protocol Animations"
                description="Watch CSMA/CD, the Leaky Bucket algorithm, and the TCP three-way handshake animated step by step."
                path="/protocol-animations"
                buttonText="Watch Animations"
                buttonClass="btn-primary"
              />

              <DashboardCard
                icon="🤖"
                title="AI Learning Assistant"
                description="Ask a chatbot about networking concepts or how to use any feature on this platform."
                path="/ai-assistant"
                buttonText="Ask a Question"
                buttonClass="btn-success"
              />

              <DashboardCard
                icon="🔧"
                title="Cisco Packet Tracer Lab"
                description="Practice router, switch, VLAN and IP configuration."
                path="/packet-tracer"
                buttonText="Open Lab"
                buttonClass="btn-dark"
              />

              <DashboardCard
                icon="🤖"
                title="Network Troubleshooter"
                description="Enter a network problem and receive guided troubleshooting steps."
                path="/troubleshooting"
                buttonText="Troubleshoot"
                buttonClass="btn-warning"
              />

              <DashboardCard
                icon="📡"
                title="Network Tests"
                description="Learn about connectivity testing and review available network test results."
                path="/tests"
                buttonText="View Tests"
                buttonClass="btn-info"
              />

              <DashboardCard
                icon="🔀"
                title="Learn VLANs"
                description="Understand VLAN segmentation and how VLANs separate campus departments."
                path="/vlans"
                buttonText="Explore VLANs"
                buttonClass="btn-outline-success"
              />

              <DashboardCard
                icon="👤"
                title="My Profile"
                description="View your account information and profile details."
                path="/profile"
                buttonText="View Profile"
                buttonClass="btn-outline-primary"
              />

            </div>

          </>
        )}


        {/* =====================================================
            PROJECT INFORMATION
        ====================================================== */}

        <div className="card shadow-sm border-0 mt-5">

          <div className="card-body p-4">

            <h4 className="fw-bold">
              🔐 Secure Campus Network
            </h4>

            <p className="text-muted mb-0">

              This application provides an interactive
              representation of a campus computer network.
              It combines React, Node.js, Express, MongoDB,
              JWT authentication, 3D network visualization,
              network monitoring, troubleshooting tools and
              Cisco Packet Tracer simulation.

            </p>

          </div>

        </div>


        {/* =====================================================
            QUICK NAVIGATION
        ====================================================== */}

        <div className="card shadow-sm border-0 mt-4">

          <div className="card-body p-4">

            <h4 className="fw-bold mb-3">
              Quick Navigation
            </h4>

            <div className="d-flex flex-wrap gap-2">

              <Link
                to="/network-topology"
                className="btn btn-primary"
              >
                🌐 3D Topology
              </Link>

              <Link
                to="/packet-tracer"
                className="btn btn-dark"
              >
                🔧 Packet Tracer
              </Link>

              <Link
                to="/troubleshooting"
                className="btn btn-warning"
              >
                🤖 Troubleshooter
              </Link>

              {role === "admin" && (
                <>
                  <Link
                    to="/devices"
                    className="btn btn-outline-primary"
                  >
                    🖥️ Devices
                  </Link>

                  <Link
                    to="/vlans"
                    className="btn btn-outline-success"
                  >
                    🔀 VLANs
                  </Link>

                  <Link
                    to="/monitoring"
                    className="btn btn-outline-info"
                  >
                    📊 Monitoring
                  </Link>
                </>
              )}

              <Link
                to="/profile"
                className="btn btn-outline-secondary"
              >
                👤 Profile
              </Link>

            </div>

          </div>

        </div>


        {/* =====================================================
            LOGOUT
        ====================================================== */}

        <div className="text-center mt-5 mb-4">

          <button
            onClick={logout}
            className="btn btn-danger btn-lg px-5"
          >
            Logout
          </button>

        </div>

      </div>

    </div>
  );
}

export default Dashboard;