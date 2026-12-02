import React, { useEffect, useRef, useState } from "react";
import API from "../services/api";
import socket from "../services/socket";

function Chat() {
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  let user = null;
  try {
    const storedUser = localStorage.getItem("user");
    if (storedUser) user = JSON.parse(storedUser);
  } catch (err) {
    console.error("Unable to read user:", err);
  }

  // =====================================================
  // Load message history once on mount
  // =====================================================
  useEffect(() => {
    const loadMessages = async () => {
      try {
        const response = await API.get("/messages");
        if (response.data.success) {
          setMessages(response.data.messages || []);
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load messages."
        );
      } finally {
        setLoading(false);
      }
    };

    loadMessages();
  }, []);

  // =====================================================
  // Live: append new messages as they arrive via Socket.io
  // =====================================================
  useEffect(() => {
    const onMessage = (message) => {
      setMessages((prev) => [...prev, message]);
    };
    socket.on("chat:message", onMessage);
    return () => socket.off("chat:message", onMessage);
  }, []);

  // Auto-scroll to the latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!content.trim() || sending) return;

    setSending(true);
    try {
      await API.post("/messages", { content });
      setContent("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to send message.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: "800px" }}>
      <h3 className="fw-bold mb-1">💬 Campus Chat</h3>
      <p className="text-muted">
        A shared, real-time chat between students and administrators.
      </p>

      {error && <div className="alert alert-danger">{error}</div>}

      <div
        className="card shadow-sm"
        style={{ height: "60vh", display: "flex", flexDirection: "column" }}
      >
        <div
          className="card-body"
          style={{ flex: 1, overflowY: "auto", background: "#f8fafc" }}
        >
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status"></div>
            </div>
          ) : messages.length === 0 ? (
            <p className="text-muted text-center mt-5">
              No messages yet — say hello!
            </p>
          ) : (
            messages.map((msg) => {
              const isMe = user && msg.sender === user.id;
              const isAdmin = msg.senderRole === "admin";
              return (
                <div
                  key={msg._id}
                  className={`d-flex mb-2 ${isMe ? "justify-content-end" : "justify-content-start"}`}
                >
                  <div
                    className={`p-2 px-3 rounded-3 shadow-sm ${isMe ? "text-white" : ""}`}
                    style={{
                      maxWidth: "75%",
                      background: isMe ? "#0d6efd" : "#ffffff",
                      border: isMe ? "none" : "1px solid #e2e8f0",
                    }}
                  >
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <strong style={{ fontSize: "12.5px" }}>{msg.senderName}</strong>
                      {isAdmin && (
                        <span className="badge bg-danger" style={{ fontSize: "9px" }}>
                          ADMIN
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: "14px", wordBreak: "break-word" }}>
                      {msg.content}
                    </div>
                    <div
                      className="text-end mt-1"
                      style={{ fontSize: "10px", opacity: 0.7 }}
                    >
                      {new Date(msg.createdAt).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={sendMessage} className="border-top p-2 d-flex gap-2">
          <input
            type="text"
            className="form-control"
            placeholder="Type a message..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={1000}
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={sending || !content.trim()}
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

export default Chat;