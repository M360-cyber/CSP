import React, { useEffect, useRef, useState } from "react";
import API from "../services/api";

const SUGGESTED_QUESTIONS = [
  "What is a VLAN?",
  "Difference between TCP and UDP?",
  "What is the OSI model?",
  "How do I take a quiz?",
  "What is CSMA/CD?",
];

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hi! 👋 I'm your Network Learning Assistant, powered by Gemini. Ask me anything about networking concepts, or how to use this platform!",
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const sendMessage = async (text) => {
    const trimmed = (text ?? input).trim();
    if (!trimmed || typing) return;

    const newHistory = [...messages, { sender: "user", text: trimmed }];
    setMessages(newHistory);
    setInput("");
    setError("");
    setTyping(true);

    try {
      const response = await API.post("/assistant/chat", {
        message: trimmed,
        history: newHistory,
      });

      if (response.data.success) {
        setMessages((prev) => [
          ...prev,
          { sender: "bot", text: response.data.reply, source: response.data.source },
        ]);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to reach the AI assistant right now."
      );
    } finally {
      setTyping(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="container py-4" style={{ maxWidth: "800px" }}>
      <h3 className="fw-bold mb-1">🤖 AI Learning Assistant</h3>
      <p className="text-muted mb-3">
        Ask me about networking concepts or how to use any feature on this platform — powered by Gemini.
      </p>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="d-flex flex-wrap gap-2 mb-3">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            className="btn btn-sm btn-outline-primary rounded-pill"
            onClick={() => sendMessage(q)}
            disabled={typing}
          >
            {q}
          </button>
        ))}
      </div>

      <div
        className="card shadow-sm"
        style={{ height: "55vh", display: "flex", flexDirection: "column" }}
      >
        <div
          className="card-body"
          style={{ flex: 1, overflowY: "auto", background: "#f8fafc" }}
        >
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`d-flex mb-2 ${msg.sender === "user" ? "justify-content-end" : "justify-content-start"}`}
            >
              {msg.sender === "bot" && (
                <span style={{ fontSize: "22px", marginRight: "8px" }}>🤖</span>
              )}
              <div
                className={`p-2 px-3 rounded-3 shadow-sm ${msg.sender === "user" ? "text-white" : ""}`}
                style={{
                  maxWidth: "75%",
                  background: msg.sender === "user" ? "#0d6efd" : "#ffffff",
                  border: msg.sender === "user" ? "none" : "1px solid #e2e8f0",
                  fontSize: "14px",
                  whiteSpace: "pre-wrap",
                }}
              >
                {msg.text}
                {msg.source === "fallback" && (
                  <div className="mt-1" style={{ fontSize: "10px", opacity: 0.6 }}>
                    ⚡ quick answer
                  </div>
                )}
              </div>
            </div>
          ))}

          {typing && (
            <div className="d-flex justify-content-start mb-2">
              <span style={{ fontSize: "22px", marginRight: "8px" }}>🤖</span>
              <div
                className="p-2 px-3 rounded-3 shadow-sm"
                style={{ background: "#ffffff", border: "1px solid #e2e8f0" }}
              >
                <span className="text-muted">thinking...</span>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSubmit} className="border-top p-2 d-flex gap-2">
          <input
            type="text"
            className="form-control"
            placeholder="Ask a networking question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={typing}
          />
          <button type="submit" className="btn btn-primary" disabled={!input.trim() || typing}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
}