const express = require("express");

const {
  register,
  login,
  promoteToAdmin,
  forgotPassword,
} = require("../controllers/authController");

const {
  protect,
  adminOnly,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

// Only an existing admin can promote another user to admin.
router.put("/promote/:id", protect, adminOnly, promoteToAdmin);

// Simplified forgot password (email + new password, no email link needed)
router.post("/forgot-password", forgotPassword);

module.exports = router;