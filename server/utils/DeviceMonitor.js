const cron = require("node-cron");
const Device = require("../models/Device");

// =====================================================
// AUTOMATED DEVICE MONITOR
// =====================================================
// Simulates a real Network Operations Center: every 15 seconds, it
// "checks" a random device and occasionally flips its status - just
// like a real monitoring agent would detect a device going down or
// coming back up. Every change is saved to MongoDB AND pushed instantly
// to every connected browser tab via Socket.io, so the dashboard updates
// itself with zero polling and zero page refresh.
//
// This is intentionally simple (no real ICMP/ping calls) since this is
// a classroom project, but the architecture - background job + database
// write + WebSocket broadcast - is exactly the pattern real monitoring
// tools (e.g. Nagios, Zabbix, PRTG) use under the hood.

function startDeviceMonitor(io) {
  console.log("Device monitor started - checking devices every 15s");

  cron.schedule("*/15 * * * * *", async () => {
    try {
      const devices = await Device.find();

      if (devices.length === 0) return;

      // Pick one random device to "check" this cycle.
      const device = devices[Math.floor(Math.random() * devices.length)];

      // 80% chance the device stays healthy, 20% chance something changes.
      const roll = Math.random();
      let newStatus = device.status;

      if (roll < 0.12) {
        newStatus = "Offline";
      } else if (roll < 0.2) {
        newStatus = "Maintenance";
      } else {
        newStatus = "Online";
      }

      if (newStatus !== device.status) {
        device.status = newStatus;
        await device.save();

        console.log(
          `[Monitor] ${device.name} -> ${newStatus}`
        );

        // Push the change to every connected client immediately.
        io.emit("device:update", {
          device,
          message: `${device.name} is now ${newStatus}`,
          timestamp: new Date(),
        });
      }
    } catch (error) {
      console.error("Device monitor error:", error.message);
    }
  });
}

module.exports = startDeviceMonitor;