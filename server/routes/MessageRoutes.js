const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const Message = require("../models/Message");
const User = require("../models/User");

const router = express.Router();

/*
========================================
GET RECENT MESSAGES
========================================
Returns the last 100 messages, oldest first, so the chat window can
just render them top to bottom.
*/

router.get("/", protect, async (req, res) => {
  try {
    const messages = await Message.find()
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({
      success: true,
      messages: messages.reverse(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

/*
========================================
SEND A MESSAGE
========================================
Any logged-in user (student or admin) can post. The message is saved
to MongoDB, then broadcast instantly to every connected client via
Socket.io, so it appears in everyone's chat window with no refresh.
*/

router.post("/", protect, async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message cannot be empty",
      });
    }

    const userId = req.user.id || req.user._id || req.user.userId;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    const message = await Message.create({
      sender: user._id,
      senderName: user.name,
      senderRole: user.role,
      content: content.trim(),
    });

    const io = req.app.get("io");
    if (io) {
      io.emit("chat:message", message);
    }

    res.status(201).json({
      success: true,
      message,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;