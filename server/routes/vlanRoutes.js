const express = require("express");

const {
  protect,
  adminOnly
} = require("../middleware/authMiddleware");

const VLAN = require("../models/VLAN");

const router = express.Router();

// Get VLANs
router.get("/", protect, async (req, res) => {
  try {
    const vlans = await VLAN.find().sort({ vlanId: 1 });

    res.json({
      success: true,
      vlans
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Create VLAN
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const vlan = await VLAN.create(req.body);

    res.status(201).json({
      success: true,
      message: "VLAN created successfully",
      vlan
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;