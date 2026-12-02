const express = require("express");
const ping = require("ping");

const {
  protect,
  adminOnly
} = require("../middleware/authMiddleware");

const NetworkTest = require("../models/NetworkTest");

const router = express.Router();

/*
========================================
GET ALL NETWORK TESTS
========================================
*/

router.get("/", protect, async (req, res) => {
  try {
    const tests = await NetworkTest
      .find()
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      tests
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
});


/*
========================================
REAL ICMP PING
========================================
Actually pings the given host from the server using the system's ping
utility (via the "ping" npm package) instead of the student self-reporting
a result. Works cross-platform (Windows/Mac/Linux) since it wraps the
OS's own ping command.
*/

router.post("/ping", protect, async (req, res) => {
  try {
    const { host } = req.body;

    if (!host) {
      return res.status(400).json({
        success: false,
        message: "A host or IP address is required",
      });
    }

    const result = await ping.promise.probe(host, {
      timeout: 4,
    });

    let pingResult;
    if (result.alive) {
      pingResult = "Successful";
    } else if (result.output && result.output.toLowerCase().includes("unreachable")) {
      pingResult = "Destination host unreachable";
    } else {
      pingResult = "Request timed out";
    }

    res.json({
      success: true,
      alive: result.alive,
      time: result.time,
      pingResult,
      raw: result.output,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to run ping: " + error.message,
    });
  }
});


/*
========================================
CREATE NETWORK TEST
========================================
*/

router.post("/", protect, async (req, res) => {

  try {

    const {
      device,
      sourceIP,
      destinationIP,
      pingResult,
      description
    } = req.body;

    const test = await NetworkTest.create({

      device,
      sourceIP,
      destinationIP,
      pingResult,
      description,

      testedBy: req.user.id ||
                req.user._id ||
                req.user.userId

    });

    // Broadcast this new test live to anyone viewing the Network Tests
    // page right now, the same way device changes are broadcast.
    const io = req.app.get("io");
    if (io) {
      io.emit("test:new", {
        test,
        message: `New test recorded: ${device} \u2192 ${destinationIP} (${pingResult})`,
        timestamp: new Date(),
      });
    }

    res.status(201).json({

      success: true,

      message: "Network test saved successfully",

      test

    });

  } catch (error) {

    res.status(400).json({

      success: false,

      message: error.message

    });

  }

});


/*
========================================
DELETE NETWORK TEST
ADMIN ONLY
========================================
*/

router.delete("/:id", protect, adminOnly, async (req, res) => {

  try {

    await NetworkTest.findByIdAndDelete(
      req.params.id
    );

    res.json({

      success: true,

      message: "Network test deleted successfully"

    });

  } catch (error) {

    res.status(500).json({

      success: false,

      message: error.message

    });

  }

});


module.exports = router;