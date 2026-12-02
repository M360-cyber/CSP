import React, { useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

function Learning() {
  const [selectedTopic, setSelectedTopic] = useState(null);

  const topics = [
    {
      id: 1,
      icon: "🌐",
      title: "Computer Networks",
      shortDescription:
        "Learn the fundamentals of computer networks, communication and network architecture.",
      definition:
        "A computer network is a group of connected computers and devices that communicate with each other and share resources.",
      points: [
        "A network allows devices to communicate with each other.",
        "Networks can share files, printers and internet connections.",
        "LAN is commonly used within a building or campus.",
        "WAN connects networks over large geographical areas.",
        "Communication takes place using networking protocols.",
      ],
      example:
        "A college campus network connecting computer labs, classrooms, servers and administrative offices is an example of a computer network.",
      quiz: [
        {
          question: "What is a computer network?",
          options: [
            "A group of connected devices",
            "A single computer",
            "Only a printer",
            "Only a server",
          ],
          answer: "A group of connected devices",
        },
        {
          question: "Which network is normally used within a campus?",
          options: ["LAN", "WAN", "PAN", "Internet"],
          answer: "LAN",
        },
      ],
    },

    {
      id: 2,
      icon: "🖥️",
      title: "Network Devices",
      shortDescription:
        "Understand routers, switches, servers, access points and other network devices.",
      definition:
        "Network devices are hardware components used to connect computers and control communication between devices in a network.",
      points: [
        "A switch connects devices within a local network.",
        "A router connects different networks.",
        "A server provides services and resources to clients.",
        "An access point provides wireless network connectivity.",
        "A firewall helps control network traffic.",
      ],
      example:
        "In a college network, switches connect computers in a laboratory while a router connects the campus network to other networks.",
      quiz: [
        {
          question: "Which device connects different networks?",
          options: ["Router", "Keyboard", "Monitor", "Printer"],
          answer: "Router",
        },
        {
          question: "Which device commonly connects computers in a LAN?",
          options: ["Switch", "Router only", "Scanner", "Speaker"],
          answer: "Switch",
        },
      ],
    },

    {
      id: 3,
      icon: "📡",
      title: "IP Addressing",
      shortDescription:
        "Learn IPv4 addressing, subnet masks, gateways and basic network configuration.",
      definition:
        "An IP address is a logical address assigned to a device so that it can be identified and communicate on a network.",
      points: [
        "IPv4 addresses contain 32 bits.",
        "An IPv4 address is normally written in dotted-decimal notation.",
        "A subnet mask identifies the network and host portions.",
        "A default gateway allows communication with other networks.",
        "Each device on the same network should have an appropriate IP configuration.",
      ],
      example:
        "A computer may have an IP address such as 192.168.1.10 with subnet mask 255.255.255.0.",
      quiz: [
        {
          question: "How many bits are in an IPv4 address?",
          options: ["32", "16", "64", "128"],
          answer: "32",
        },
        {
          question: "What identifies the network and host portions of an IPv4 address?",
          options: [
            "Subnet mask",
            "MAC address",
            "Username",
            "Password",
          ],
          answer: "Subnet mask",
        },
      ],
    },

    {
      id: 4,
      icon: "🔀",
      title: "VLANs",
      shortDescription:
        "Understand how VLANs divide a network into logical segments.",
      definition:
        "A VLAN, or Virtual Local Area Network, logically divides a physical network into separate broadcast domains.",
      points: [
        "VLANs improve logical network organization.",
        "Different departments can be placed in different VLANs.",
        "VLANs can reduce unnecessary broadcast traffic.",
        "Communication between VLANs normally requires routing.",
        "VLANs can improve network security through segmentation.",
      ],
      example:
        "A college can use VLAN 10 for Administration, VLAN 20 for Faculty, VLAN 30 for Students and VLAN 40 for the Laboratory.",
      quiz: [
        {
          question: "What does VLAN stand for?",
          options: [
            "Virtual Local Area Network",
            "Virtual Large Access Network",
            "Variable Local Area Node",
            "Virtual Link Access Network",
          ],
          answer: "Virtual Local Area Network",
        },
        {
          question: "Why are VLANs used?",
          options: [
            "Network segmentation",
            "Increasing monitor size",
            "Printing documents",
            "Installing software",
          ],
          answer: "Network segmentation",
        },
      ],
    },

    {
      id: 5,
      icon: "🔧",
      title: "Routing",
      shortDescription:
        "Learn how routers forward packets between different networks.",
      definition:
        "Routing is the process of selecting a path for packets to travel from a source network to a destination network.",
      points: [
        "Routers use routing information to forward packets.",
        "A routing table contains information about available routes.",
        "Static routes can be manually configured.",
        "Dynamic routing protocols can learn routes automatically.",
        "The default gateway is used when communication goes outside the local network.",
      ],
      example:
        "When a computer in the student VLAN communicates with a server in another network, a router or Layer 3 switch can route the packets between the networks.",
      quiz: [
        {
          question: "What is routing?",
          options: [
            "Selecting a path for packets",
            "Creating a password",
            "Formatting a computer",
            "Installing a switch",
          ],
          answer: "Selecting a path for packets",
        },
        {
          question: "Which device normally performs routing?",
          options: ["Router", "Monitor", "Keyboard", "Printer"],
          answer: "Router",
        },
      ],
    },

    {
      id: 6,
      icon: "🔐",
      title: "Network Security",
      shortDescription:
        "Learn basic concepts of access control, VLAN isolation and secure networking.",
      definition:
        "Network security involves protecting network devices, data and communication from unauthorized access and other threats.",
      points: [
        "Strong passwords help protect user accounts.",
        "Access control limits who can access network resources.",
        "VLAN segmentation can separate different groups of users.",
        "Firewalls can control network traffic.",
        "Regular monitoring can help identify unusual network activity.",
      ],
      example:
        "A campus can separate student computers from administrative systems using VLANs and access-control policies.",
      quiz: [
        {
          question: "What is the main purpose of network security?",
          options: [
            "Protect network resources",
            "Increase screen brightness",
            "Play games",
            "Print documents",
          ],
          answer: "Protect network resources",
        },
        {
          question: "Which can help separate different groups in a network?",
          options: ["VLAN", "Monitor", "Keyboard", "Mouse"],
          answer: "VLAN",
        },
      ],
    },

    {
      id: 7,
      icon: "📚",
      title: "Reference Models",
      shortDescription:
        "Understand the OSI and TCP/IP reference models that describe how network communication is organized in layers.",
      definition:
        "A reference model breaks network communication down into layers, where each layer has a specific job and passes data to the layer above or below it. The OSI model has 7 layers, while the TCP/IP model (which the real internet uses) has 4.",
      points: [
        "OSI Model (7 layers, top to bottom): Application, Presentation, Session, Transport, Network, Data Link, Physical.",
        "A common memory trick for OSI: 'All People Seem To Need Data Processing.'",
        "TCP/IP Model (4 layers): Application, Transport, Internet, Network Access.",
        "The Physical/Network Access layer deals with cables, switches and raw bits.",
        "The Network/Internet layer is where IP addressing and routing happen.",
        "The Transport layer (TCP/UDP) manages reliable delivery and port numbers.",
        "The Application layer is where protocols like HTTP, FTP and DNS operate.",
        "Layering means each layer can change independently — for example, swapping Wi-Fi for Ethernet doesn't affect how a browser works.",
      ],
      example:
        "When you open a website, the Application layer (HTTP) requests the page, the Transport layer (TCP) breaks it into segments, the Network layer (IP) addresses and routes those segments, and the Physical layer sends the actual electrical or radio signals through the cable or Wi-Fi.",
      quiz: [
        {
          question: "How many layers does the OSI model have?",
          options: ["4", "5", "7", "3"],
          answer: "7",
        },
        {
          question: "Which OSI layer is responsible for IP addressing and routing?",
          options: ["Application", "Network", "Physical", "Session"],
          answer: "Network",
        },
        {
          question: "Which model does the real internet actually use?",
          options: ["OSI Model", "TCP/IP Model", "ISO Model", "LAN Model"],
          answer: "TCP/IP Model",
        },
      ],
    },
  ];

  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const openTopic = (topic) => {
    setSelectedTopic(topic);
    setQuizAnswers({});
    setQuizSubmitted(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const closeTopic = () => {
    setSelectedTopic(null);
    setQuizAnswers({});
    setQuizSubmitted(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleAnswer = (questionIndex, answer) => {
    setQuizAnswers((previous) => ({
      ...previous,
      [questionIndex]: answer,
    }));
  };

  const submitQuiz = () => {
    setQuizSubmitted(true);

    if (selectedTopic) {
      const finalScore = selectedTopic.quiz.reduce((total, question, index) => {
        return quizAnswers[index] === question.answer ? total + 1 : total;
      }, 0);

      API.post("/progress", {
        topicId: selectedTopic.id,
        topicTitle: selectedTopic.title,
        score: finalScore,
        totalQuestions: selectedTopic.quiz.length,
      }).catch((err) => {
        console.error("Unable to save quiz progress:", err);
      });
    }
  };

  const getScore = () => {
    if (!selectedTopic) return 0;

    return selectedTopic.quiz.reduce((score, question, index) => {
      if (quizAnswers[index] === question.answer) {
        return score + 1;
      }

      return score;
    }, 0);
  };

  // =====================================================
  // LESSON VIEW
  // =====================================================

  if (selectedTopic) {
    const score = getScore();

    return (
      <div
        className="container-fluid py-5"
        style={{
          minHeight: "100vh",
          background: "#f8fafc",
        }}
      >
        <div className="container">

          {/* Back Button */}

          <button
            onClick={closeTopic}
            className="btn btn-outline-primary mb-4"
          >
            ← Back to Learning Center
          </button>


          {/* Lesson Header */}

          <div className="card shadow-lg border-0 mb-4">
            <div className="card-body p-5 text-center">

              <div
                style={{
                  fontSize: "70px",
                }}
              >
                {selectedTopic.icon}
              </div>

              <h1 className="fw-bold mt-3">
                {selectedTopic.title}
              </h1>

              <p className="text-muted">
                {selectedTopic.shortDescription}
              </p>

            </div>
          </div>


          {/* Definition */}

          <div className="card shadow-sm border-0 mb-4">

            <div className="card-body p-4">

              <h3 className="fw-bold">
                📖 What is {selectedTopic.title}?
              </h3>

              <p className="fs-5 text-muted mb-0">
                {selectedTopic.definition}
              </p>

            </div>

          </div>


          {/* Key Points */}

          <div className="card shadow-sm border-0 mb-4">

            <div className="card-body p-4">

              <h3 className="fw-bold mb-3">
                📌 Key Points
              </h3>

              <ul className="list-group">

                {selectedTopic.points.map((point, index) => (
                  <li
                    key={index}
                    className="list-group-item"
                  >
                    <strong>{index + 1}.</strong>{" "}
                    {point}
                  </li>
                ))}

              </ul>

            </div>

          </div>


          {/* Practical Example */}

          <div className="card shadow-sm border-0 mb-4">

            <div className="card-body p-4">

              <h3 className="fw-bold">
                💡 Practical Example
              </h3>

              <div className="alert alert-info mb-0">
                {selectedTopic.example}
              </div>

            </div>

          </div>


          {/* Quiz */}

          <div className="card shadow-sm border-0 mb-4">

            <div className="card-body p-4">

              <h3 className="fw-bold mb-4">
                📝 Quick Quiz
              </h3>

              {selectedTopic.quiz.map((question, questionIndex) => (
                <div
                  key={questionIndex}
                  className="mb-4"
                >

                  <h5 className="fw-bold">
                    {questionIndex + 1}.{" "}
                    {question.question}
                  </h5>

                  {question.options.map((option, optionIndex) => {

                    const isSelected =
                      quizAnswers[questionIndex] === option;

                    const isCorrect =
                      quizSubmitted &&
                      option === question.answer;

                    const isWrong =
                      quizSubmitted &&
                      isSelected &&
                      option !== question.answer;

                    return (
                      <button
                        key={optionIndex}
                        type="button"
                        onClick={() =>
                          handleAnswer(
                            questionIndex,
                            option
                          )
                        }
                        disabled={quizSubmitted}
                        className="btn w-100 text-start p-3 mb-2 d-flex align-items-center gap-2"
                        style={{
                          border: "2px solid",
                          borderColor: isCorrect
                            ? "#3ddc84"
                            : isWrong
                            ? "#ff5c5c"
                            : isSelected
                            ? "#4da6ff"
                            : "#dee2e6",
                          background: isCorrect
                            ? "#e9fbf1"
                            : isWrong
                            ? "#feecec"
                            : isSelected
                            ? "#eaf4ff"
                            : "#fff",
                          borderRadius: "10px",
                          fontWeight: isSelected ? 600 : 400,
                          opacity: quizSubmitted && !isSelected && !isCorrect ? 0.6 : 1,
                          cursor: quizSubmitted ? "default" : "pointer",
                          transition: "all 0.15s ease",
                        }}
                      >
                        <span
                          style={{
                            width: "22px",
                            height: "22px",
                            borderRadius: "50%",
                            border: "2px solid",
                            borderColor: isCorrect
                              ? "#3ddc84"
                              : isWrong
                              ? "#ff5c5c"
                              : isSelected
                              ? "#4da6ff"
                              : "#adb5bd",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                            fontSize: "13px",
                          }}
                        >
                          {isCorrect ? "✓" : isWrong ? "✕" : isSelected ? "●" : ""}
                        </span>
                        <span>{option}</span>
                      </button>
                    );
                  })}

                </div>
              ))}


              {!quizSubmitted ? (

                <button
                  onClick={submitQuiz}
                  className="btn btn-success btn-lg"
                >
                  Submit Quiz
                </button>

              ) : (

                <div className="alert alert-success">

                  <h4 className="fw-bold">
                    Quiz Completed
                  </h4>

                  <p className="mb-0">
                    Your score:{" "}
                    <strong>
                      {score} / {selectedTopic.quiz.length}
                    </strong>
                  </p>

                </div>

              )}

            </div>

          </div>


          {/* Practical Tools */}

          <div className="card shadow-sm border-0 mb-4">

            <div className="card-body p-4">

              <h3 className="fw-bold">
                🧪 Practice on the Platform
              </h3>

              <p className="text-muted">
                Apply what you learned using the practical
                networking tools available in the project.
              </p>

              <div className="d-flex flex-wrap gap-2">

                <Link
                  to="/network-topology"
                  className="btn btn-primary"
                >
                  🌐 3D Network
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

              </div>

            </div>

          </div>


          {/* Bottom Back */}

          <div className="text-center">

            <button
              onClick={closeTopic}
              className="btn btn-outline-primary"
            >
              ← Back to All Topics
            </button>

          </div>

        </div>
      </div>
    );
  }


  // =====================================================
  // LEARNING CENTER
  // =====================================================

  return (
    <div
      className="container-fluid py-5"
      style={{
        minHeight: "100vh",
        background: "#f8fafc",
      }}
    >
      <div className="container">

        {/* Header */}

        <div className="text-center mb-5">

          <h1 className="fw-bold">
            📚 Network Learning Center
          </h1>

          <p className="text-muted fs-5">
            Learn computer networking concepts through
            interactive lessons and quizzes.
          </p>

        </div>


        {/* Topics */}

        <div className="row g-4">

          {topics.map((topic) => (

            <div
              className="col-md-6 col-lg-4"
              key={topic.id}
            >

              <div
                className="card shadow-sm border-0 h-100"
                style={{
                  transition: "0.2s",
                }}
              >

                <div className="card-body text-center p-4 d-flex flex-column">

                  <div
                    style={{
                      fontSize: "55px",
                    }}
                  >
                    {topic.icon}
                  </div>

                  <h4 className="fw-bold mt-3">
                    {topic.title}
                  </h4>

                  <p className="text-muted">
                    {topic.shortDescription}
                  </p>

                  <button
                    className="btn btn-primary mt-auto"
                    onClick={() => openTopic(topic)}
                  >
                    Start Learning
                  </button>

                </div>

              </div>

            </div>

          ))}

        </div>


        {/* Practical Learning */}

        <div className="card shadow-sm border-0 mt-5">

          <div className="card-body p-4">

            <h3 className="fw-bold">
              🧪 Practical Network Learning
            </h3>

            <p className="text-muted">
              After studying the concepts, practice networking
              using the interactive tools in the Secure Campus
              Network platform.
            </p>

            <div className="d-flex flex-wrap gap-2">

              <Link
                to="/network-topology"
                className="btn btn-primary"
              >
                🌐 Explore 3D Topology
              </Link>

              <Link
                to="/packet-tracer"
                className="btn btn-dark"
              >
                🔧 Packet Tracer Lab
              </Link>

              <Link
                to="/troubleshooting"
                className="btn btn-warning"
              >
                🤖 Troubleshoot
              </Link>

            </div>

          </div>

        </div>


        {/* Dashboard */}

        <div className="text-center mt-5">

          <Link
            to="/dashboard"
            className="btn btn-outline-primary"
          >
            ← Back to Dashboard
          </Link>

        </div>

      </div>
    </div>
  );
}

export default Learning;