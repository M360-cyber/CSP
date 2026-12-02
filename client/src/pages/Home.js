import React from "react";
import { Link } from "react-router-dom";

function Home() {
  return (
    <div>

      {/* =====================================================
          HERO SECTION
      ====================================================== */}

      <section
        className="py-5"
        style={{
          background:
            "linear-gradient(135deg, #0d6efd, #084298)",
          color: "white",
        }}
      >

        <div className="container py-5">

          <div className="row align-items-center">

            <div className="col-lg-7">

              <span className="badge bg-light text-primary mb-3 px-3 py-2">
                Computer Networks CSP Project
              </span>

              <h1 className="display-4 fw-bold mb-4">
                Secure Campus Network
              </h1>

              <p className="lead mb-4">
                A web-based network management and learning
                platform for understanding, monitoring and
                managing a campus computer network.
              </p>

              <div className="d-flex flex-wrap gap-3">

                <Link
                  to="/login"
                  className="btn btn-light btn-lg px-4"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="btn btn-outline-light btn-lg px-4"
                >
                  Register
                </Link>

              </div>

            </div>


            <div className="col-lg-5 text-center mt-5 mt-lg-0">

              <div
                className="bg-white text-primary rounded-circle shadow-lg mx-auto d-flex align-items-center justify-content-center"
                style={{
                  width: "230px",
                  height: "230px",
                  fontSize: "100px",
                }}
              >
                🌐
              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          ABOUT PROJECT
      ====================================================== */}

      <section className="py-5">

        <div className="container">

          <div className="text-center mb-5">

            <h2 className="fw-bold">
              Secure Campus Network Platform
            </h2>

            <p className="text-muted">
              Explore networking concepts through practical
              and interactive tools.
            </p>

          </div>


          <div className="row g-4">

            {/* Card 1 */}

            <div className="col-md-4">

              <div className="card border-0 shadow-sm h-100">

                <div className="card-body text-center p-4">

                  <div className="display-4 mb-3">
                    🌐
                  </div>

                  <h4 className="fw-bold">
                    Network Topology
                  </h4>

                  <p className="text-muted">
                    Explore the structure of a campus network
                    and understand how network devices are
                    connected.
                  </p>

                </div>

              </div>

            </div>


            {/* Card 2 */}

            <div className="col-md-4">

              <div className="card border-0 shadow-sm h-100">

                <div className="card-body text-center p-4">

                  <div className="display-4 mb-3">
                    📚
                  </div>

                  <h4 className="fw-bold">
                    Network Learning
                  </h4>

                  <p className="text-muted">
                    Learn routers, switches, IP addressing,
                    VLANs, routing and network security.
                  </p>

                </div>

              </div>

            </div>


            {/* Card 3 */}

            <div className="col-md-4">

              <div className="card border-0 shadow-sm h-100">

                <div className="card-body text-center p-4">

                  <div className="display-4 mb-3">
                    🔐
                  </div>

                  <h4 className="fw-bold">
                    Network Security
                  </h4>

                  <p className="text-muted">
                    Understand VLAN isolation, authentication
                    and basic campus network security.
                  </p>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          FEATURES
      ====================================================== */}

      <section
        className="py-5"
        style={{
          background: "#f8fafc",
        }}
      >

        <div className="container">

          <div className="text-center mb-5">

            <h2 className="fw-bold">
              Project Features
            </h2>

          </div>


          <div className="row g-4">

            <div className="col-md-6 col-lg-3">

              <div className="card border-0 shadow-sm h-100">

                <div className="card-body text-center">

                  <div className="fs-1">
                    🖥️
                  </div>

                  <h5 className="fw-bold mt-3">
                    Device Management
                  </h5>

                  <p className="text-muted small">
                    View and manage network devices.
                  </p>

                </div>

              </div>

            </div>


            <div className="col-md-6 col-lg-3">

              <div className="card border-0 shadow-sm h-100">

                <div className="card-body text-center">

                  <div className="fs-1">
                    🔀
                  </div>

                  <h5 className="fw-bold mt-3">
                    VLAN Management
                  </h5>

                  <p className="text-muted small">
                    Understand campus VLAN segmentation.
                  </p>

                </div>

              </div>

            </div>


            <div className="col-md-6 col-lg-3">

              <div className="card border-0 shadow-sm h-100">

                <div className="card-body text-center">

                  <div className="fs-1">
                    🤖
                  </div>

                  <h5 className="fw-bold mt-3">
                    Troubleshooting
                  </h5>

                  <p className="text-muted small">
                    Get guided network troubleshooting
                    suggestions.
                  </p>

                </div>

              </div>

            </div>


            <div className="col-md-6 col-lg-3">

              <div className="card border-0 shadow-sm h-100">

                <div className="card-body text-center">

                  <div className="fs-1">
                    🔧
                  </div>

                  <h5 className="fw-bold mt-3">
                    Packet Tracer
                  </h5>

                  <p className="text-muted small">
                    Practice network configuration and
                    simulation.
                  </p>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          TECHNOLOGY STACK
      ====================================================== */}

      <section className="py-5">

        <div className="container">

          <div className="card shadow-sm border-0">

            <div className="card-body p-5">

              <h3 className="fw-bold text-center mb-4">
                Technology Stack
              </h3>

              <div className="row text-center g-4">

                <div className="col-6 col-md-3">

                  <h5 className="fw-bold">
                    React
                  </h5>

                  <p className="text-muted mb-0">
                    Frontend
                  </p>

                </div>


                <div className="col-6 col-md-3">

                  <h5 className="fw-bold">
                    Node.js
                  </h5>

                  <p className="text-muted mb-0">
                    Backend
                  </p>

                </div>


                <div className="col-6 col-md-3">

                  <h5 className="fw-bold">
                    Express
                  </h5>

                  <p className="text-muted mb-0">
                    REST API
                  </p>

                </div>


                <div className="col-6 col-md-3">

                  <h5 className="fw-bold">
                    MongoDB
                  </h5>

                  <p className="text-muted mb-0">
                    Database
                  </p>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          CALL TO ACTION
      ====================================================== */}

      <section
        className="py-5 text-center"
        style={{
          background: "#212529",
          color: "white",
        }}
      >

        <div className="container">

          <h2 className="fw-bold">
            Start Exploring the Network
          </h2>

          <p className="text-light mb-4">
            Register as a student or login to access the
            Secure Campus Network platform.
          </p>

          <div className="d-flex justify-content-center gap-3">

            <Link
              to="/register"
              className="btn btn-primary btn-lg"
            >
              Create Account
            </Link>

            <Link
              to="/login"
              className="btn btn-outline-light btn-lg"
            >
              Login
            </Link>

          </div>

        </div>

      </section>

    </div>
  );
}

export default Home;