const express = require("express");

const {
  protect,
  adminOnly,
} = require("../middleware/authMiddleware");

const Device = require("../models/Device");

const router = express.Router();


// =====================================================
// GET ALL DEVICES
// GET /api/devices
// Student + Admin
// =====================================================
router.get("/", protect, async (req, res) => {

  try {

    const devices = await Device.find()
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: devices.length,
      devices,
    });

  } catch (error) {

    console.error("Get devices error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve devices",
    });
  }
});


// =====================================================
// GET SINGLE DEVICE
// GET /api/devices/:id
// Student + Admin
// =====================================================
router.get("/:id", protect, async (req, res) => {

  try {

    const device = await Device.findById(req.params.id);

    if (!device) {
      return res.status(404).json({
        success: false,
        message: "Device not found",
      });
    }

    res.status(200).json({
      success: true,
      device,
    });

  } catch (error) {

    console.error("Get single device error:", error);

    res.status(400).json({
      success: false,
      message: "Invalid device ID",
    });
  }
});


// =====================================================
// ADD DEVICE
// POST /api/devices
// ADMIN ONLY
// =====================================================
router.post("/", protect, adminOnly, async (req, res) => {

  try {

    const {
      name,
      type,
      ipAddress,
      location,
      status,
      description,
    } = req.body;


    // Required fields
    if (
      !name ||
      !type ||
      !ipAddress ||
      !location
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name, type, IP address and location are required",
      });
    }


    const device = await Device.create({
      name,
      type,
      ipAddress,
      location,
      status: status || "Online",
      description: description || "",
    });


    // Broadcast the new device to every connected client instantly.
    req.app.get("io").emit("device:new", {
      device,
      message: `${device.name} was added to the network`,
      timestamp: new Date(),
    });

    res.status(201).json({
      success: true,
      message: "Device added successfully",
      device,
    });

  } catch (error) {

    console.error("Add device error:", error);

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});


// =====================================================
// UPDATE DEVICE STATUS
// PUT /api/devices/:id/status
// ADMIN ONLY
// =====================================================
router.put(
  "/:id/status",
  protect,
  adminOnly,
  async (req, res) => {

    try {

      const { status } = req.body;

      const allowedStatuses = [
        "Online",
        "Offline",
        "Maintenance",
      ];


      if (!allowedStatuses.includes(status)) {

        return res.status(400).json({
          success: false,
          message:
            "Invalid status. Use Online, Offline or Maintenance.",
        });
      }


      const device =
        await Device.findByIdAndUpdate(
          req.params.id,
          {
            status,
          },
          {
            new: true,
            runValidators: true,
          }
        );


      if (!device) {

        return res.status(404).json({
          success: false,
          message: "Device not found",
        });
      }


      // Broadcast the manual status change live to all clients.
      req.app.get("io").emit("device:update", {
        device,
        message: `${device.name} was manually set to ${device.status}`,
        timestamp: new Date(),
      });

      res.status(200).json({
        success: true,
        message:
          "Device status updated successfully",
        device,
      });

    } catch (error) {

      console.error(
        "Update device status error:",
        error
      );

      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
);


// =====================================================
// UPDATE DEVICE
// PUT /api/devices/:id
// ADMIN ONLY
// =====================================================
router.put(
  "/:id",
  protect,
  adminOnly,
  async (req, res) => {

    try {

      const device =
        await Device.findByIdAndUpdate(
          req.params.id,
          req.body,
          {
            new: true,
            runValidators: true,
          }
        );


      if (!device) {

        return res.status(404).json({
          success: false,
          message: "Device not found",
        });
      }


      // Broadcast the edit live to all clients.
      req.app.get("io").emit("device:update", {
        device,
        message: `${device.name} was updated`,
        timestamp: new Date(),
      });

      res.status(200).json({
        success: true,
        message: "Device updated successfully",
        device,
      });

    } catch (error) {

      console.error(
        "Update device error:",
        error
      );

      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
);


// =====================================================
// DELETE DEVICE
// DELETE /api/devices/:id
// ADMIN ONLY
// =====================================================
router.delete(
  "/:id",
  protect,
  adminOnly,
  async (req, res) => {

    try {

      const device =
        await Device.findByIdAndDelete(
          req.params.id
        );


      if (!device) {

        return res.status(404).json({
          success: false,
          message: "Device not found",
        });
      }


      // Broadcast the deletion live to all clients.
      req.app.get("io").emit("device:delete", {
        deviceId: device._id,
        message: `${device.name} was removed from the network`,
        timestamp: new Date(),
      });

      res.status(200).json({
        success: true,
        message: "Device deleted successfully",
      });

    } catch (error) {

      console.error(
        "Delete device error:",
        error
      );

      res.status(400).json({
        success: false,
        message: "Invalid device ID",
      });
    }
  }
);


module.exports = router;