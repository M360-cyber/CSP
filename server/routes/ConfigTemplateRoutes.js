const express = require("express");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const ConfigTemplate = require("../models/ConfigTemplate");

const router = express.Router();

// =====================================================
// DEFAULT CONFIGS (used to seed the database the first time
// this route is used, so the app works out of the box even
// before any admin has edited anything)
// =====================================================
const DEFAULTS = {
  Router: `
enable
configure terminal

hostname CAMPUS-ROUTER

interface gigabitEthernet 0/0
ip address 192.168.1.1 255.255.255.0
no shutdown

exit
ip routing

end
write memory
`,

  "Core Switch": `
enable
configure terminal

hostname CORE-SWITCH

vlan 10
name ADMINISTRATION

vlan 20
name FACULTY

vlan 30
name STUDENTS

vlan 40
name LABORATORY

interface gigabitEthernet 0/1
switchport mode trunk

interface gigabitEthernet 0/2
switchport mode trunk

end
write memory
`,

  "Admin Switch": `
enable
configure terminal

hostname ADMIN-SWITCH

vlan 10
name ADMINISTRATION

interface range fastEthernet 0/1-10
switchport mode access
switchport access vlan 10

end
write memory
`,

  "Faculty Switch": `
enable
configure terminal

hostname FACULTY-SWITCH

vlan 20
name FACULTY

interface range fastEthernet 0/1-10
switchport mode access
switchport access vlan 20

end
write memory
`,

  "Student Switch": `
enable
configure terminal

hostname STUDENT-SWITCH

vlan 30
name STUDENTS

interface range fastEthernet 0/1-10
switchport mode access
switchport access vlan 30

end
write memory
`,

  "Lab Switch": `
enable
configure terminal

hostname LAB-SWITCH

vlan 40
name LABORATORY

interface range fastEthernet 0/1-10
switchport mode access
switchport access vlan 40

end
write memory
`,

  Server: `
Server IP Address:

192.168.40.10

Subnet Mask:

255.255.255.0

Default Gateway:

192.168.40.1

VLAN:

40 - LABORATORY
`,

  PC: `
PC Network Configuration:

IP Address:

192.168.10.10

Subnet Mask:

255.255.255.0

Default Gateway:

192.168.10.1

DNS:

192.168.40.10
`,
};

/*
========================================
GET ALL CONFIG TEMPLATES
========================================
Any logged-in user (student or admin) can view these. If the
collection is empty (first run), it's seeded from DEFAULTS first.
*/
router.get("/", protect, async (req, res) => {
  try {
    const count = await ConfigTemplate.countDocuments();

    if (count === 0) {
      const seedDocs = Object.entries(DEFAULTS).map(([deviceName, configText]) => ({
        deviceName,
        configText,
      }));
      await ConfigTemplate.insertMany(seedDocs);
    }

    const templates = await ConfigTemplate.find();

    // Return as a simple { deviceName: configText } map, matching how
    // the frontend previously used its hardcoded object.
    const map = {};
    templates.forEach((t) => {
      map[t.deviceName] = t.configText;
    });

    res.json({
      success: true,
      templates: map,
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
UPDATE A CONFIG TEMPLATE (admin only)
========================================
*/
router.put("/:deviceName", protect, adminOnly, async (req, res) => {
  try {
    const { deviceName } = req.params;
    const { configText } = req.body;

    if (!configText || !configText.trim()) {
      return res.status(400).json({
        success: false,
        message: "Config text cannot be empty",
      });
    }

    const userId = req.user.id || req.user._id || req.user.userId;

    const updated = await ConfigTemplate.findOneAndUpdate(
      { deviceName },
      { configText, updatedBy: userId },
      { new: true, upsert: true }
    );

    res.json({
      success: true,
      message: `${deviceName} configuration updated`,
      template: updated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;