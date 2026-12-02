const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const QuizResult = require("../models/QuizResult");

const router = express.Router();

/*
========================================
SAVE A QUIZ RESULT
========================================
Called every time a student submits a quiz. We keep every attempt
(rather than overwriting) so progress history is preserved, and
compute the "best score per topic" when reading it back.
*/
router.post("/", protect, async (req, res) => {
  try {
    const { topicId, topicTitle, score, totalQuestions } = req.body;

    if (
      topicId === undefined ||
      !topicTitle ||
      score === undefined ||
      !totalQuestions
    ) {
      return res.status(400).json({
        success: false,
        message: "topicId, topicTitle, score and totalQuestions are required",
      });
    }

    const userId = req.user.id || req.user._id || req.user.userId;

    const result = await QuizResult.create({
      user: userId,
      topicId,
      topicTitle,
      score,
      totalQuestions,
    });

    res.status(201).json({
      success: true,
      result,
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
GET MY PROGRESS SUMMARY
========================================
Returns the best attempt per topic, plus overall stats: how many
distinct topics attempted and the average best-score percentage.
*/
router.get("/me", protect, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id || req.user.userId;

    const results = await QuizResult.find({ user: userId }).sort({ createdAt: 1 });

    // Keep only the best attempt per topic
    const bestByTopic = {};
    results.forEach((r) => {
      const pct = (r.score / r.totalQuestions) * 100;
      const existing = bestByTopic[r.topicId];
      if (!existing || pct > existing.percent) {
        bestByTopic[r.topicId] = {
          topicId: r.topicId,
          topicTitle: r.topicTitle,
          score: r.score,
          totalQuestions: r.totalQuestions,
          percent: Math.round(pct),
          attempts: 0,
        };
      }
    });
    results.forEach((r) => {
      if (bestByTopic[r.topicId]) bestByTopic[r.topicId].attempts += 1;
    });

    const topics = Object.values(bestByTopic);
    const topicsCompleted = topics.length;
    const averageScore = topicsCompleted
      ? Math.round(topics.reduce((sum, t) => sum + t.percent, 0) / topicsCompleted)
      : 0;

    res.json({
      success: true,
      topicsCompleted,
      averageScore,
      topics,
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
GET CLASS LEADERBOARD
========================================
Ranks every student by their average best-score percentage across
the topics they've completed. Ties are broken by who has completed
more topics. Only the top 10 are returned.
*/
router.get("/leaderboard", protect, async (req, res) => {
  try {
    const results = await QuizResult.find().populate("user", "name role");

    // Group by user, then find each user's best score per topic
    const byUser = {};
    results.forEach((r) => {
      if (!r.user) return; // skip if the user was deleted
      const uid = r.user._id.toString();
      if (!byUser[uid]) {
        byUser[uid] = { name: r.user.name, role: r.user.role, byTopic: {} };
      }
      const pct = (r.score / r.totalQuestions) * 100;
      const existing = byUser[uid].byTopic[r.topicId];
      if (!existing || pct > existing) {
        byUser[uid].byTopic[r.topicId] = pct;
      }
    });

    const leaderboard = Object.values(byUser)
      .filter((u) => u.role === "student") // leaderboard is for students only
      .map((u) => {
        const percents = Object.values(u.byTopic);
        const topicsCompleted = percents.length;
        const averageScore = topicsCompleted
          ? Math.round(percents.reduce((a, b) => a + b, 0) / topicsCompleted)
          : 0;
        return { name: u.name, topicsCompleted, averageScore };
      })
      .sort((a, b) => b.averageScore - a.averageScore || b.topicsCompleted - a.topicsCompleted)
      .slice(0, 10);

    res.json({
      success: true,
      leaderboard,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;