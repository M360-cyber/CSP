import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import socket from "../services/socket";

function Navbar() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  let user = null;
  try {
    const storedUser = localStorage.getItem("user");
    if (storedUser) user = JSON.parse(storedUser);
  } catch (err) {
    console.error("Unable to read user:", err);
  }
  const isAdmin = user?.role === "admin";

  const [studentsOnline, setStudentsOnline] = useState(0);

  useEffect(() => {
    if (!token) return;

    // Tell the server our role right away (and again if the socket
    // reconnects), so it can count students accurately.
    const identify = () => socket.emit("identify", { role: user?.role });
    identify();
    socket.on("connect", identify);

    const onStudentsOnline = (count) => setStudentsOnline(count);
    socket.on("students:online", onStudentsOnline);

    return () => {
      socket.off("connect", identify);
      socket.off("students:online", onStudentsOnline);
    };
  }, [token]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow">

      <div className="container">

        {/* Brand */}

        <Link
          className="navbar-brand fw-bold"
          to="/"
        >
          Secure Campus Network
        </Link>

        {/* Live students-online indicator — admin only */}
        {token && isAdmin && (
          <span
            className="badge bg-success ms-2 d-none d-md-inline-block"
            title="Students currently connected via live WebSocket"
          >
            ● {studentsOnline} student{studentsOnline === 1 ? "" : "s"} online
          </span>
        )}


        {/* Mobile Button */}

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarMenu"
        >
          <span className="navbar-toggler-icon"></span>
        </button>


        {/* Navigation */}

        <div
          className="collapse navbar-collapse"
          id="navbarMenu"
        >

          <ul className="navbar-nav ms-auto">

            {/* Home */}

            <li className="nav-item">
              <Link
                className="nav-link"
                to="/"
              >
                Home
              </Link>
            </li>


            {/* About / Impact */}

            <li className="nav-item">
              <Link
                className="nav-link"
                to="/about"
              >
                About
              </Link>
            </li>


            {/* Dashboard */}

            {token && (
              <li className="nav-item">
                <Link
                  className="nav-link"
                  to="/dashboard"
                >
                  Dashboard
                </Link>
              </li>
            )}


            {/* 3D Topology */}

            {token && (
              <li className="nav-item">
                <Link
                  className="nav-link"
                  to="/network-topology"
                >
                  3D Topology
                </Link>
              </li>
            )}


            {/* Reference Models */}

            {token && (
              <li className="nav-item">
                <Link
                  className="nav-link"
                  to="/reference-models"
                >
                  Reference Models
                </Link>
              </li>
            )}


            {/* Devices */}

            {token && (
              <li className="nav-item">
                <Link
                  className="nav-link"
                  to="/devices"
                >
                  Devices
                </Link>
              </li>
            )}


            {/* VLANs */}

            {token && (
              <li className="nav-item">
                <Link
                  className="nav-link"
                  to="/vlans"
                >
                  VLANs
                </Link>
              </li>
            )}


            {/* Network Tests */}

            {token && (
              <li className="nav-item">
                <Link
                  className="nav-link"
                  to="/tests"
                >
                  Network Tests
                </Link>
              </li>
            )}


            {/* Network Monitoring (admin) */}

            {token && (
              <li className="nav-item">
                <Link
                  className="nav-link"
                  to="/monitoring"
                >
                  Monitoring
                </Link>
              </li>
            )}


            {/* AI Troubleshooter */}

            {token && (
              <li className="nav-item">
                <Link
                  className="nav-link"
                  to="/troubleshooting"
                >
                  AI Troubleshooter
                </Link>
              </li>
            )}


            {/* Packet Tracer */}

            {token && (
              <li className="nav-item">
                <Link
                  className="nav-link"
                  to="/packet-tracer"
                >
                  Packet Tracer
                </Link>
              </li>
            )}


            {/* Protocol Animations */}

            {token && (
              <li className="nav-item">
                <Link
                  className="nav-link"
                  to="/protocol-animations"
                >
                  🎬 Protocols
                </Link>
              </li>
            )}

            {/* Class Leaderboard */}

            {token && (
              <li className="nav-item">
                <Link
                  className="nav-link"
                  to="/leaderboard"
                >
                  🏆 Leaderboard
                </Link>
              </li>
            )}

            {/* AI Learning Assistant */}

            {token && (
              <li className="nav-item">
                <Link
                  className="nav-link"
                  to="/ai-assistant"
                >
                  🤖 Assistant
                </Link>
              </li>
            )}


            {/* Campus Chat */}

            {token && (
              <li className="nav-item">
                <Link
                  className="nav-link"
                  to="/chat"
                >
                  💬 Chat
                </Link>
              </li>
            )}


            {/* Profile */}

            {token && (
              <li className="nav-item">
                <Link
                  className="nav-link"
                  to="/profile"
                >
                  Profile
                </Link>
              </li>
            )}


            {/* Logout */}

            {token ? (
              <li className="nav-item ms-lg-2">

                <button
                  className="btn btn-danger btn-sm mt-1"
                  onClick={logout}
                >
                  Logout
                </button>

              </li>
            ) : (
              <li className="nav-item">

                <Link
                  className="nav-link"
                  to="/login"
                >
                  Login
                </Link>

              </li>
            )}

          </ul>

        </div>

      </div>

    </nav>
  );
}

export default Navbar;