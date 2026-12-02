const express = require("express");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

const SYSTEM_PROMPT = `You are a friendly, knowledgeable Network Learning Assistant embedded in a
student project called "Secure Campus Network" - a Computer Networks CSP.

Help students:
- Understand networking concepts: OSI/TCP-IP models, VLANs, IP addressing,
  subnetting, routing, switching, TCP vs UDP, DNS, DHCP, network topologies,
  CSMA/CD, ALOHA, sliding window protocols, CRC/checksums, and related topics.
- Navigate this platform's features: Learning Center quizzes, 3D Network
  Topology, Reference Models, Protocol Animations, Packet Tracer Lab,
  Network Tests, the Leaderboard, Campus Chat, and the AI Troubleshooter.

Keep answers clear, concise, and educational. Use short paragraphs or
bullet points where that makes an answer easier to scan, especially if
the student asks you to summarize, list, or simplify something. If asked
about something unrelated to networking or this platform, gently steer
the conversation back to networking topics.`;

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

// Google sometimes answers 503 ("high demand") or 429 (rate limit) for a
// few seconds at a time. Retrying quietly usually gets through.
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function callGemini(url, body) {
  const delays = [1000, 2500, 5000];
  let response;
  let data;

  for (let attempt = 0; attempt <= delays.length; attempt++) {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    data = await response.json();

    if (response.ok) break;

    const busy = response.status === 503 || response.status === 429;
    if (!busy || attempt === delays.length) break;

    await sleep(delays[attempt]);
  }

  return { response, data };
}

// =====================================================
// FALLBACK: rule-based knowledge base
// =====================================================
// Used whenever Gemini is unavailable (busy, not configured, network
// error) so the assistant ALWAYS gives a useful answer instead of an
// error message. Same keyword-scoring technique as the AI
// Troubleshooter's classifier.
const KNOWLEDGE_BASE = [
  { keywords: ["vlan", "virtual lan"], answer: "A VLAN (Virtual LAN) logically divides a physical network into separate broadcast domains, even if devices are on the same physical switch. This platform uses VLAN 10 (Administration), VLAN 20 (Faculty), VLAN 30 (Students), and VLAN 40 (Laboratory) to keep each department's traffic isolated and more secure." },
  { keywords: ["ip address", "what is ip"], answer: "An IP address is a unique numerical label assigned to each device on a network, used to identify and locate it. IPv4 addresses look like 192.168.1.1 (four numbers 0-255 separated by dots)." },
  { keywords: ["subnet", "subnetting", "subnet mask"], answer: "Subnetting divides a large network into smaller sub-networks. A subnet mask (like 255.255.255.0) tells a device which part of an IP address is the network portion and which part identifies the specific device (host)." },
  { keywords: ["mac address"], answer: "A MAC address is a unique physical identifier burned into a device's network card, used at the Data Link layer to deliver frames within a local network — unlike an IP address, it doesn't change when a device moves networks." },
  { keywords: ["dns", "domain name"], answer: "DNS (Domain Name System) translates human-friendly domain names like 'example.com' into IP addresses. Check out the Protocol Animations page for a full animated DNS resolution walkthrough!" },
  { keywords: ["dhcp"], answer: "DHCP (Dynamic Host Configuration Protocol) automatically assigns IP addresses, subnet masks, and gateways to devices when they join a network, so admins don't have to configure each one manually." },
  { keywords: ["router", "router and switch", "router vs switch"], answer: "A router connects different networks together using IP addresses (Network layer). A switch connects devices within the same local network using MAC addresses (Data Link layer). Routers connect networks; switches connect devices within one network." },
  { keywords: ["switch"], answer: "A switch connects multiple devices within the same local network and forwards data only to the specific device it's intended for, based on MAC addresses." },
  { keywords: ["tcp", "udp", "tcp vs udp"], answer: "TCP is connection-oriented and reliable — it guarantees delivery and order, but is slower. UDP is connectionless and faster, but doesn't guarantee delivery — used for streaming, gaming, and VoIP where speed matters more than perfect reliability." },
  { keywords: ["osi model", "osi layers", "7 layers"], answer: "The OSI Model has 7 layers: Application, Presentation, Session, Transport, Network, Data Link, and Physical. Try the Reference Models page for a full animation of data moving through these layers!" },
  { keywords: ["tcp/ip model", "tcp ip model"], answer: "The TCP/IP Model has 4 layers: Application, Transport, Internet, and Network Access — the model the real internet actually runs on." },
  { keywords: ["firewall"], answer: "A firewall monitors and controls incoming and outgoing network traffic based on security rules, acting as a barrier between trusted and untrusted networks." },
  { keywords: ["csma", "collision"], answer: "CSMA/CD is how Ethernet handles multiple devices sharing one cable — stations listen before sending, and if two send at once and collide, they back off and retry. See the Protocol Animations page to watch it happen step by step!" },
  { keywords: ["topology", "network topology"], answer: "A network topology is the arrangement of devices and connections in a network — Star, Bus, Ring, Mesh, Tree, and Hybrid are the common types. Visit the 3D Topology page to explore all six interactively!" },
  { keywords: ["gateway", "default gateway"], answer: "A default gateway is the device (usually a router) that connects a local network to other networks or the internet." },
  { keywords: ["quiz", "take a quiz", "learning center"], answer: "Head to the Learning Center, pick any topic, read the lesson, then take the Quick Quiz at the bottom. Your scores save automatically to your Learning Progress on the Dashboard!" },
  { keywords: ["leaderboard", "ranking", "top score"], answer: "The Leaderboard shows the top 10 students ranked by average quiz score. It uses your best score per topic, so retaking a quiz to improve never hurts you." },
  { keywords: ["password", "reset password", "forgot password"], answer: "Click 'Forgot Password?' on the Login page, enter your email and a new password, and it resets immediately — no email link needed." },
  { keywords: ["packet tracer", "cisco config"], answer: "The Packet Tracer Lab page shows real Cisco CLI configurations. Try the '🔴 Run Real Ping' button to actually ping an address from the server!" },
  { keywords: ["chat", "message", "campus chat"], answer: "Campus Chat is a live, real-time chat room — messages appear instantly with no refresh, powered by WebSockets." },
  { keywords: ["troubleshoot", "ai troubleshooter", "network problem"], answer: "The AI Troubleshooter lets you describe a network problem in plain English and get back a diagnosis, likely causes, solutions, and Cisco commands." },
  { keywords: ["hello", "hi", "hey"], answer: "Hi! 👋 Ask me about networking concepts like VLANs, IP addressing, the OSI model, or how to use any feature on this platform!" },
  { keywords: ["thank", "thanks"], answer: "You're welcome! Feel free to ask me anything else. 😊" },
];

function getFallbackReply(message) {
  const text = message.toLowerCase();
  let best = null;
  let bestScore = 0;

  KNOWLEDGE_BASE.forEach((entry) => {
    let score = 0;
    entry.keywords.forEach((kw) => {
      if (text.includes(kw)) score += kw.split(" ").length;
    });
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  });

  if (best) return best.answer;

  return "I'm not sure about that one yet! Try asking about networking topics like VLANs, IP addressing, subnetting, the OSI model, routers vs switches, or how to use a feature on this platform (like quizzes, the leaderboard, or Packet Tracer).";
}

router.post("/chat", protect, async (req, res) => {
  const { message, history } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({
      success: false,
      message: "A message is required",
    });
  }

  // No API key configured at all — go straight to the fallback, no need
  // to even attempt a network call.
  if (!process.env.GOOGLE_API_KEY) {
    return res.json({
      success: true,
      reply: getFallbackReply(message),
      source: "fallback",
    });
  }

  try {
    const recentHistory = (history || []).slice(-10).map((h) => ({
      role: h.sender === "user" ? "user" : "model",
      parts: [{ text: h.text }],
    }));

    const contents = [
      ...recentHistory,
      { role: "user", parts: [{ text: message }] },
    ];

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${process.env.GOOGLE_API_KEY}`;

    const { response, data } = await callGemini(url, {
      system_instruction: {
        parts: [{ text: SYSTEM_PROMPT }],
      },
      contents,
    });

    if (!response.ok) {
      console.error("Gemini API error, using fallback:", data);
      return res.json({
        success: true,
        reply: getFallbackReply(message),
        source: "fallback",
      });
    }

    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!reply) {
      return res.json({
        success: true,
        reply: getFallbackReply(message),
        source: "fallback",
      });
    }

    res.json({
      success: true,
      reply,
      source: "gemini",
    });
  } catch (error) {
    // Network error, timeout, or anything unexpected - still answer.
    console.error("Assistant chat error, using fallback:", error.message);
    res.json({
      success: true,
      reply: getFallbackReply(message),
      source: "fallback",
    });
  }
});

module.exports = router;