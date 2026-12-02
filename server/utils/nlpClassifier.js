// =====================================================
// Simple Network Troubleshooting Classifier
// =====================================================
//
// FIXED VERSION:
// 1. category values now match the short keys used in
//    troubleshootingKnowledge.js ("ip", "vlan", "gateway",
//    "connectivity", "switch", "router", "server", "general")
//    instead of long labels that never matched anything.
// 2. Every category is scored against the input, so the
//    classifier now returns a real confidence score and a
//    list of alternate categories instead of always
//    stopping at the first if-statement.
// =====================================================

const CATEGORY_KEYWORDS = {
  ip: ["ip", "address", "invalid"],
  vlan: ["vlan", "segment", "broadcast"],
  gateway: ["gateway", "router", "different network"],
  connectivity: ["ping", "cannot connect", "not reachable", "unreachable"],
  switch: ["switch"],
  router: ["routing"],
  server: ["server"],
};

function classifyProblem(data) {
  const {
    deviceType,
    pingResult,
    problem,
  } = data || {};

  const text = String(problem || "").toLowerCase();
  const device = String(deviceType || "").toLowerCase();

  const scores = {};

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    keywords.forEach((keyword) => {
      if (text.includes(keyword)) score += 1;
    });
    if (scores[category] === undefined) scores[category] = score;
  }

  // Ping result is a strong, exact signal for connectivity problems.
  if (
    pingResult === "Request timed out" ||
    pingResult === "Destination host unreachable" ||
    pingResult === "Failed"
  ) {
    scores.connectivity += 2;
  }

  // Device type is a strong signal for its matching category.
  if (device === "switch") scores.switch += 2;
  if (device === "router") scores.router += 2;
  if (device === "server") scores.server += 2;

  // Rank categories by score, highest first.
  const ranked = Object.entries(scores)
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1]);

  if (ranked.length === 0) {
    return {
      category: "general",
      confidence: 0.3,
      alternates: [],
    };
  }

  const [topCategory, topScore] = ranked[0];
  const totalScore = ranked.reduce((sum, [, score]) => sum + score, 0);

  // Confidence: proportion of total signal captured by the top category,
  // with a floor of 0.5 and a ceiling of 0.98 so it never looks falsely
  // certain or falsely weak.
  const confidence = Math.min(0.98, Math.max(0.5, topScore / totalScore));

  const alternates = ranked
    .slice(1, 3)
    .map(([category, score]) => ({
      category,
      confidence: Math.min(0.9, Math.max(0.1, score / totalScore)),
    }));

  return {
    category: topCategory,
    confidence: Number(confidence.toFixed(2)),
    alternates,
  };
}

module.exports = {
  classifyProblem,
};