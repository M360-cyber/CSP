const express = require("express");

const {
  protect
} = require("../middleware/authMiddleware");

const {
  classifyProblem
} = require("../utils/nlpClassifier");

let CATEGORY_DATA = {};
try {
  CATEGORY_DATA = require("../utils/troubleshootingKnowledge") || {};
} catch (requireError) {
  console.error(
    "Could not load troubleshootingKnowledge.js — using safe defaults instead:",
    requireError.message
  );
}

const router = express.Router();


// =====================================================
// AI NETWORK TROUBLESHOOTING
// =====================================================

router.post("/analyze", protect, async (req, res) => {
  try {

    const {
      problem,
      device,
      ipAddress,
      subnetMask,
      gateway,
      vlan,
      pingResult
    } = req.body;


    // -------------------------------------------------
    // Validate problem
    // -------------------------------------------------

    if (!problem || !problem.trim()) {

      return res.status(400).json({
        success: false,
        message: "Please describe the network problem"
      });

    }


    // -------------------------------------------------
    // Classify network problem
    // -------------------------------------------------

    let classification;
    try {
      classification = classifyProblem({
        problem,
        deviceType: device,
        ipAddress,
        subnetMask,
        gateway,
        vlan,
        pingResult
      });
    } catch (classifyError) {
      console.error("classifyProblem threw an error:", classifyError);
      classification = { category: "general", confidence: 0.3, alternates: [] };
    }

    if (!classification || typeof classification !== "object") {
      classification = { category: "general", confidence: 0.3, alternates: [] };
    }


    // -------------------------------------------------
    // Get troubleshooting knowledge — defensively. This NEVER throws,
    // even if troubleshootingKnowledge.js is missing a category, is
    // malformed, or failed to load entirely above.
    // -------------------------------------------------

    const rawData =
      (CATEGORY_DATA && CATEGORY_DATA[classification.category]) ||
      (CATEGORY_DATA && CATEGORY_DATA.general) ||
      {};

    const data = {
      label: rawData.label || "General Network Problem",
      severity: rawData.severity || "Medium",
      diagnosis:
        rawData.diagnosis ||
        "Based on the details provided, this appears to be a general network connectivity issue. Please provide more specific details (device type, IP configuration, or ping result) for a more precise diagnosis.",
      causes: Array.isArray(rawData.causes) ? rawData.causes : [],
      solutions: Array.isArray(rawData.solutions) ? rawData.solutions : [],
      commands: Array.isArray(rawData.commands) ? rawData.commands : [],
    };


    // -------------------------------------------------
    // Send analysis
    // -------------------------------------------------

    res.json({

      success: true,

      analysis: {

        problem: problem,

        device:
          device || "Not specified",

        ipAddress:
          ipAddress || "Not specified",

        subnetMask:
          subnetMask || "Not specified",

        gateway:
          gateway || "Not specified",

        vlan:
          vlan || "Not specified",

        pingResult:
          pingResult || "Not specified",


        // ---------------------------------------------
        // Diagnosis
        // ---------------------------------------------

        category:
          data.label,

        severity:
          data.severity,

        diagnosis:
          data.diagnosis,


        // ---------------------------------------------
        // Troubleshooting information
        // ---------------------------------------------

        possibleCauses:
          data.causes,

        recommendedSolutions:
          data.solutions,

        ciscoCommands:
          data.commands,


        // ---------------------------------------------
        // Classifier information
        // ---------------------------------------------

        classification: {

          confidence:
            classification.confidence ?? 0.3,

          alternates:
            (Array.isArray(classification.alternates) ? classification.alternates : []).map(
              (alt) => ({

                category:
                  (CATEGORY_DATA[alt.category] || {}).label ||
                  alt.category,

                confidence:
                  alt.confidence

              })
            )

        }

      }

    });


  } catch (error) {

    console.error(
      "Troubleshooting error:",
      error
    );


    res.status(500).json({

      success: false,

      message:
        "Unable to analyze network problem"

    });

  }

});


module.exports = router;