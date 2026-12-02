import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import "./index.css";

// =====================================================
// Components
// =====================================================

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

// =====================================================
// Pages
// =====================================================

import Home from "./pages/Home";
import About from "./pages/About";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Learning from "./pages/Learning";
import ReferenceModels from "./pages/ReferenceModels";
import Chat from "./pages/Chat";
import ProtocolAnimations from "./pages/ProtocolAnimations";
import Leaderboard from "./pages/Leaderboard";
import AIAssistant from "./pages/AIAssistant";
import Devices from "./pages/Devices";
import VLANs from "./pages/VLANs";
import NetworkTests from "./pages/NetworkTests";
import Troubleshooting from "./pages/Troubleshooting";
import Profile from "./pages/Profile";
import PacketTracerLab from "./pages/PacketTracerLab";
import NetworkTopology from "./pages/NetworkTopology";
import NetworkMonitoring from "./pages/NetworkMonitoring";

function App() {
  return (
    <BrowserRouter>

      {/* =====================================================
          NAVBAR
      ====================================================== */}

      <Navbar />


      {/* =====================================================
          ROUTES
      ====================================================== */}

      <Routes>

        {/* =====================================================
            PUBLIC ROUTES
        ====================================================== */}

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/about"
          element={<About />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/register"
          element={<Register />}
        />


        {/* =====================================================
            PROTECTED ROUTES
            User must be logged in (Student or Admin)
        ====================================================== */}

        <Route element={<ProtectedRoute />}>

          {/* Dashboard */}

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />


          {/* Learning */}

          <Route
            path="/learning"
            element={<Learning />}
          />


          {/* Reference Models (OSI / TCP-IP animation) */}

          <Route
            path="/reference-models"
            element={<ReferenceModels />}
          />


          {/* Campus Chat */}

          <Route
            path="/chat"
            element={<Chat />}
          />


          {/* Protocol Animations (CSMA/CD, Leaky Bucket, TCP Handshake) */}

          <Route
            path="/protocol-animations"
            element={<ProtocolAnimations />}
          />

          {/* Class Leaderboard */}

          <Route
            path="/leaderboard"
            element={<Leaderboard />}
          />

          {/* AI Learning Assistant */}

          <Route
            path="/ai-assistant"
            element={<AIAssistant />}
          />


          {/* Network Topology */}

          <Route
            path="/network-topology"
            element={<NetworkTopology />}
          />


          {/* Network Devices — view for both roles, */}
          {/* Devices.js itself gates Add/Edit/Delete behind isAdmin */}

          <Route
            path="/devices"
            element={<Devices />}
          />


          {/* VLANs — view for both roles */}

          <Route
            path="/vlans"
            element={<VLANs />}
          />


          {/* Network Tests */}

          <Route
            path="/tests"
            element={<NetworkTests />}
          />


          {/* Troubleshooting */}

          <Route
            path="/troubleshooting"
            element={<Troubleshooting />}
          />


          {/* Packet Tracer */}

          <Route
            path="/packet-tracer"
            element={<PacketTracerLab />}
          />


          {/* Profile */}

          <Route
            path="/profile"
            element={<Profile />}
          />

        </Route>


        {/* =====================================================
            ADMIN-ONLY ROUTES
            Student gets redirected to /dashboard automatically
        ====================================================== */}

        <Route element={<AdminRoute />}>

          {/* Network Monitoring */}

          <Route
            path="/monitoring"
            element={<NetworkMonitoring />}
          />

        </Route>


        {/* =====================================================
            INVALID URL
        ====================================================== */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>


      {/* =====================================================
          FOOTER
      ====================================================== */}

      <Footer />

    </BrowserRouter>
  );
}

export default App;