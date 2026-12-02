const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();


// =====================================================
// MIDDLEWARE
// =====================================================

// Only the React client may call this API (set CLIENT_URL in .env; several
// origins can be given separated by commas).
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:3000,http://127.0.0.1:3000")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));

app.use(express.json());

app.use(express.urlencoded({ extended: true }));


// =====================================================
// TEST ROUTE
// =====================================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Secure Campus Network API is running",
  });
});


// =====================================================
// HTTP + SOCKET.IO SERVER
// =====================================================
// We wrap the Express app in a plain http server so Socket.io can attach
// to the same port. This is what enables true real-time push updates
// (device status changes, live alerts) instead of the frontend having to
// poll the API every few seconds.

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
  },
});

// Make io reachable inside route handlers via req.app.get("io")
app.set("io", io);

// Track how many students specifically are online right now (not admins).
// Each client tells us its role right after connecting via an "identify"
// event; we keep a map of socket.id -> role so we can count accurately
// even as people connect and disconnect in any order.
const connectedRoles = new Map(); // socket.id -> "student" | "admin" | undefined

function broadcastStudentCount() {
  let studentCount = 0;
  connectedRoles.forEach((role) => {
    if (role === "student") studentCount++;
  });
  io.emit("students:online", studentCount);
}

io.on("connection", (socket) => {
  connectedRoles.set(socket.id, undefined);
  console.log(`Client connected: ${socket.id}`);

  socket.on("identify", ({ role } = {}) => {
    connectedRoles.set(socket.id, role);
    broadcastStudentCount();
  });

  socket.on("disconnect", () => {
    connectedRoles.delete(socket.id);
    broadcastStudentCount();
    console.log(`Client disconnected: ${socket.id}`);
  });
});


// =====================================================
// API ROUTES
// =====================================================

// Authentication
app.use(
  "/api/auth",
  require("./routes/authRoutes")
);

// Network Devices
app.use(
  "/api/devices",
  require("./routes/deviceRoutes")
);

// VLAN Management
app.use(
  "/api/vlans",
  require("./routes/vlanRoutes")
);

// Network Tests
app.use(
  "/api/tests",
  require("./routes/testRoutes")
);

// Network Troubleshooting
app.use(
  "/api/troubleshooting",
  require("./routes/troubleshootingRoutes")
);

// Campus Chat (real-time messages)
app.use(
  "/api/messages",
  require("./routes/MessageRoutes")
);

// Learning progress tracking
app.use(
  "/api/progress",
  require("./routes/ProgressRoutes")
);

// Editable Packet Tracer Lab config templates (admin can edit)
app.use(
  "/api/config-templates",
  require("./routes/ConfigTemplateRoutes")
);

// AI Learning Assistant (real Claude API)
app.use(
  "/api/assistant",
  require("./routes/AssistantRoutes")
);


// =====================================================
// ERROR HANDLER
// =====================================================

app.use((err, req, res, next) => {

  console.error("Server Error:", err);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });

});


// =====================================================
// PORT
// =====================================================

const PORT = process.env.PORT || 5000;


// =====================================================
// MONGODB CONNECTION
// =====================================================

mongoose
  .connect(process.env.MONGO_URI)

  .then(() => {

    console.log("=================================");
    console.log("MongoDB Connected Successfully");
    console.log("=================================");

    server.listen(PORT, () => {

      console.log(
        `Server running on http://localhost:${PORT}`
      );

    });

    // Start the background device monitor now that we're connected
    // and Socket.io is ready. This is what makes the "Network
    // Monitoring" page genuinely live instead of a static table.
    const startDeviceMonitor = require("./utils/DeviceMonitor");
    startDeviceMonitor(io);

  })

  .catch((error) => {

    console.error(
      "MongoDB connection failed:"
    );

    console.error(error.message);

    process.exit(1);

  });