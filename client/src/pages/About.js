import React from "react";
import { Link } from "react-router-dom";

// =====================================================
// EDIT THIS SECTION BEFORE YOU SUBMIT
// Replace the placeholder text below with your real
// college, mentor, team members and community details.
// =====================================================

const PROJECT_INFO = {
  institution: "Your college / university name",
  course: "Community Service Project (CSP) 2026",
  mentor: "Mentor name",
};

const TEAM = [
  { name: "Member 1 name", role: "e.g. Backend & database" },
  { name: "Member 2 name", role: "e.g. Frontend & UI" },
  { name: "Member 3 name", role: "e.g. Packet Tracer lab & networking" },
  { name: "Member 4 name", role: "e.g. Testing & documentation" },
];

// Who is the community you are serving? Describe them here.
const COMMUNITY_PROBLEM =
  "Many students learn computer networking only from slides. Practising VLANs, trunk links and inter-VLAN routing needs equipment and lab time that most students cannot get, and campus IT teams often have no simple way to see the state of their devices at a glance.";

const COMMUNITY_SOLUTION =
  "Secure Campus Network is a free, web-based platform where students can practise on a model of a campus network, test connectivity, and get guided troubleshooting, while administrators manage devices and monitor their status in real time.";

// =====================================================

const BENEFICIARIES = [
  {
    icon: "🎓",
    title: "Students",
    text: "Practise VLAN design and connectivity tests safely, see packets travel across the campus network, and learn from step-by-step troubleshooting.",
  },
  {
    icon: "👩‍🏫",
    title: "Faculty",
    text: "Use the Packet Tracer lab, protocol animations and saved test history to demonstrate networking concepts and review student results.",
  },
  {
    icon: "🛠️",
    title: "Campus IT / Admins",
    text: "Manage devices and VLANs, watch live device status, and keep a record of network tests that can be exported as a report.",
  },
];

const FEATURES = [
  ["🗺️", "Packet Tracer Lab", "Cisco configurations plus an animated source-to-destination packet path on the campus diagram."],
  ["🧪", "Network Tests", "Connectivity tests saved to MongoDB, replayable on the diagram and exportable to CSV."],
  ["🩺", "AI Troubleshooter", "Classifies a network problem and gives causes, solutions and Cisco commands."],
  ["🌐", "3D Topology", "An interactive 3D view of the campus network."],
  ["🔀", "Devices & VLANs", "Create and manage devices and the four campus VLANs."],
  ["📡", "Live Monitoring", "Real-time device status for administrators."],
  ["🎬", "Protocol Animations", "Visual explanations of how network protocols work."],
  ["🏆", "Learning tools", "Reference models, an assistant, a leaderboard and campus chat."],
];

const STACK = ["React", "Node.js", "Express", "MongoDB", "Socket.io", "JWT authentication", "Cisco Packet Tracer"];

function About() {
  return (
    <div className="container mt-4 mb-5">

      {/* HERO */}
      <div className="p-5 mb-4 bg-dark text-white rounded-3">
        <h1 className="display-6 fw-bold">About Secure Campus Network</h1>
        <p className="lead mb-3">
          A community service project that makes computer-networking practice and
          campus network management accessible to everyone.
        </p>
        <div className="small text-white-50">
          {PROJECT_INFO.course} · {PROJECT_INFO.institution} · Mentor: {PROJECT_INFO.mentor}
        </div>
      </div>

      {/* PROBLEM + SOLUTION */}
      <div className="row g-4 mb-4">
        <div className="col-md-6">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h4 className="card-title">The problem</h4>
              <p className="card-text">{COMMUNITY_PROBLEM}</p>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h4 className="card-title">Our solution</h4>
              <p className="card-text">{COMMUNITY_SOLUTION}</p>
            </div>
          </div>
        </div>
      </div>

      {/* WHO BENEFITS */}
      <h3 className="mb-3">Who benefits</h3>
      <div className="row g-4 mb-4">
        {BENEFICIARIES.map((b) => (
          <div className="col-md-4" key={b.title}>
            <div className="card h-100 shadow-sm text-center">
              <div className="card-body">
                <div style={{ fontSize: "2.5rem" }}>{b.icon}</div>
                <h5 className="card-title mt-2">{b.title}</h5>
                <p className="card-text">{b.text}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* FEATURES */}
      <h3 className="mb-3">What it does</h3>
      <div className="row g-3 mb-4">
        {FEATURES.map(([icon, title, text]) => (
          <div className="col-md-6 col-lg-3" key={title}>
            <div className="card h-100 shadow-sm">
              <div className="card-body">
                <div style={{ fontSize: "1.8rem" }}>{icon}</div>
                <h6 className="mt-2">{title}</h6>
                <p className="small text-muted mb-0">{text}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* TECH */}
      <h3 className="mb-3">Built with</h3>
      <div className="mb-4">
        {STACK.map((t) => (
          <span key={t} className="badge bg-primary me-2 mb-2 fs-6 fw-normal">{t}</span>
        ))}
      </div>

      {/* TEAM */}
      <h3 className="mb-3">Our team</h3>
      <div className="row g-3 mb-4">
        {TEAM.map((m) => (
          <div className="col-md-6 col-lg-3" key={m.name}>
            <div className="card h-100 shadow-sm text-center">
              <div className="card-body">
                <div style={{ fontSize: "2rem" }}>👤</div>
                <h6 className="mt-2 mb-1">{m.name}</h6>
                <div className="small text-muted">{m.role}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center">
        <Link className="btn btn-primary me-2" to="/packet-tracer">Try the Packet Tracer lab</Link>
        <Link className="btn btn-outline-primary" to="/">Back to home</Link>
      </div>

    </div>
  );
}

export default About;