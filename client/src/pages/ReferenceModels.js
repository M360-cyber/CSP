import React, { useEffect, useRef, useState } from "react";

/**
 * ReferenceModels.js
 * -------------------------------------------------
 * A dedicated, animated page for the OSI and TCP/IP reference models.
 * Shows data being encapsulated layer-by-layer on the sender side,
 * travelling across the physical medium, then decapsulated layer-by-layer
 * on the receiver side — the core concept that's hardest to grasp from
 * a textbook diagram alone.
 */

const OSI_LAYERS = [
  { name: "Application", unit: "Data", color: "#ff5c5c", protocols: "HTTP, FTP, DNS, SMTP", desc: "Where the user-facing application creates or requests data — e.g. a browser asking for a web page." },
  { name: "Presentation", unit: "Data", color: "#ff8c42", protocols: "SSL/TLS, JPEG, ASCII", desc: "Formats, encrypts, or compresses the data so both ends understand it the same way." },
  { name: "Session", unit: "Data", color: "#ffd166", protocols: "NetBIOS, RPC, PPTP", desc: "Opens, manages, and closes the communication session between the two devices." },
  { name: "Transport", unit: "Segment", color: "#3ddc84", protocols: "TCP, UDP", desc: "Breaks data into segments, adds port numbers, and manages reliable delivery." },
  { name: "Network", unit: "Packet", color: "#4da6ff", protocols: "IP, ICMP", desc: "Adds source/destination IP addresses and decides the best route (routing)." },
  { name: "Data Link", unit: "Frame", color: "#8c6dfb", protocols: "Ethernet, PPP, MAC", desc: "Adds MAC addresses and packages data into frames for the local network." },
  { name: "Physical", unit: "Bits", color: "#9aa5b1", protocols: "Cables, Wi-Fi, Fiber", desc: "Converts frames into raw electrical, light, or radio signals sent over the medium." },
];

const TCPIP_LAYERS = [
  { name: "Application", unit: "Data", color: "#ff5c5c", protocols: "HTTP, FTP, DNS, SMTP", desc: "Combines OSI's Application, Presentation and Session layers — where the app creates data." },
  { name: "Transport", unit: "Segment", color: "#3ddc84", protocols: "TCP, UDP", desc: "Breaks data into segments, adds port numbers, manages reliable or fast delivery." },
  { name: "Internet", unit: "Packet", color: "#4da6ff", protocols: "IP, ICMP", desc: "Adds IP addresses and handles routing between networks — this is where the real internet is 'IP'." },
  { name: "Network Access", unit: "Frame / Bits", color: "#8c6dfb", protocols: "Ethernet, Wi-Fi, ARP", desc: "Combines OSI's Data Link and Physical layers — framing plus actual signal transmission." },
];

const MODELS = {
  osi: { label: "OSI Model (7 layers)", layers: OSI_LAYERS },
  tcpip: { label: "TCP/IP Model (4 layers)", layers: TCPIP_LAYERS },
};

export default function ReferenceModels() {
  const [modelKey, setModelKey] = useState("osi");
  const layers = MODELS[modelKey].layers;
  const n = layers.length;

  // Steps: 0..n-1 = sender encapsulating at each layer (top to bottom)
  //        n      = travelling across the medium
  //        n+1..2n = receiver decapsulating at each layer (bottom to top)
  const totalSteps = n + 1 + n;
  const [step, setStep] = useState(-1); // -1 = idle
  const [playing, setPlaying] = useState(false);
  const [selectedLayer, setSelectedLayer] = useState(null);
  const timerRef = useRef(null);

  const selectModel = (key) => {
    stop();
    setStep(-1);
    setSelectedLayer(null);
    setModelKey(key);
  };

  useEffect(() => {
    return () => clearInterval(timerRef.current);
  }, []);

  const stop = () => {
    clearInterval(timerRef.current);
    setPlaying(false);
  };

  const play = () => {
    if (playing) return;
    setPlaying(true);
    setStep((s) => (s >= totalSteps - 1 ? 0 : s < 0 ? 0 : s));

    timerRef.current = setInterval(() => {
      setStep((s) => {
        const next = s + 1;
        if (next >= totalSteps) {
          clearInterval(timerRef.current);
          setPlaying(false);
          return totalSteps - 1;
        }
        return next;
      });
    }, 1000);
  };

  const reset = () => {
    stop();
    setStep(-1);
  };

  // ---- Derive display info from current step ----
  let statusText = "Click Play to send data from Sender to Receiver.";
  let senderActiveIndex = -1;
  let receiverActiveIndex = -1;
  let onWire = false;
  let headerStack = []; // layers already encapsulated, for the little tag stack

  if (step >= 0 && step < totalSteps) {
    if (step < n) {
      senderActiveIndex = step;
      headerStack = layers.slice(0, step + 1);
      statusText = `Sender — ${layers[step].name} layer: creating a ${layers[step].unit} (adds ${layers[step].protocols.split(",")[0]} info).`;
    } else if (step === n) {
      onWire = true;
      headerStack = layers;
      statusText = `Travelling across the physical medium as raw bits...`;
    } else {
      const idxFromEnd = step - n - 1; // 0 = physical layer on receiver side
      const idx = n - 1 - idxFromEnd;
      if (idx >= 0 && idx < n) {
        receiverActiveIndex = idx;
        headerStack = layers.slice(0, idx + 1);
        statusText = `Receiver — ${layers[idx].name} layer: reading and removing its header.`;
        if (idx === 0 && step === totalSteps - 1) {
          statusText = `Receiver — Application layer: original data delivered successfully!`;
        }
      }
    }
  }

  const renderStack = (side) => (
    <div className="rm-stack">
      <div className="rm-stack-title">{side === "sender" ? "🖥️ Sender" : "🖥️ Receiver"}</div>
      {layers.map((layer, i) => {
        const active = side === "sender" ? senderActiveIndex === i : receiverActiveIndex === i;
        const done =
          side === "sender"
            ? senderActiveIndex > i || onWire || receiverActiveIndex >= 0
            : receiverActiveIndex >= 0 && receiverActiveIndex < i;
        return (
          <div
            key={layer.name}
            className={`rm-layer ${active ? "rm-layer-active" : ""} ${done ? "rm-layer-done" : ""}`}
            style={{ borderColor: layer.color }}
            onClick={() => setSelectedLayer(layer)}
          >
            <span className="rm-layer-name" style={{ color: layer.color }}>{layer.name}</span>
            <span className="rm-layer-unit">{layer.unit}</span>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="container-fluid py-4 rm-wrap">
      <style>{`
        .rm-wrap { max-width: 1100px; margin: 0 auto; }
        .rm-toolbar { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin-bottom: 16px; }
        .rm-scene {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          background: radial-gradient(circle at 50% 20%, #16213e 0%, #0b1120 80%);
          border-radius: 16px;
          padding: 24px;
          position: relative;
          min-height: 460px;
        }
        .rm-stack { width: 42%; display: flex; flex-direction: column; gap: 8px; }
        .rm-stack-title { color: #fff; font-weight: 700; margin-bottom: 6px; text-align: center; }
        .rm-layer {
          border: 2px solid;
          border-radius: 8px;
          padding: 10px 14px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: rgba(255,255,255,0.03);
          color: #e2e8f0;
          cursor: pointer;
          transition: all 0.3s ease;
          font-size: 13.5px;
        }
        .rm-layer-name { font-weight: 700; }
        .rm-layer-unit { font-size: 11px; color: #94a3b8; }
        .rm-layer-active {
          background: rgba(255,255,255,0.15);
          transform: scale(1.04);
          box-shadow: 0 0 18px rgba(255,255,255,0.25);
        }
        .rm-layer-done { opacity: 0.5; }
        .rm-medium {
          position: absolute;
          left: 44%;
          right: 44%;
          bottom: 60px;
          height: 3px;
          background: #334155;
        }
        .rm-packet {
          position: absolute;
          top: -9px;
          width: 20px; height: 20px;
          border-radius: 50%;
          background: #ffd166;
          box-shadow: 0 0 14px 5px rgba(255,209,102,0.8);
          animation: rm-travel 1s linear forwards;
        }
        @keyframes rm-travel {
          from { left: 0%; margin-left: -10px; }
          to { left: 100%; margin-left: -10px; }
        }
        .rm-status {
          margin-top: 16px;
          background: #0f172a;
          color: #e2e8f0;
          border-radius: 10px;
          padding: 14px 18px;
          font-size: 14px;
          min-height: 50px;
        }
        .rm-info-panel { margin-top: 14px; }
      `}</style>

      <h3 className="fw-bold mb-1">📚 Network Reference Models</h3>
      <p className="text-muted">Watch data get wrapped (encapsulated) at each layer as it leaves the sender, then unwrapped (decapsulated) as it arrives at the receiver.</p>

      <div className="rm-toolbar">
        <div className="btn-group btn-group-sm" role="group">
          {Object.entries(MODELS).map(([key, m]) => (
            <button
              key={key}
              className={`btn ${modelKey === key ? "btn-primary" : "btn-outline-primary"}`}
              onClick={() => selectModel(key)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <button className="btn btn-sm btn-success" onClick={play} disabled={playing}>
          {playing ? "Playing..." : step >= totalSteps - 1 && step !== -1 ? "Play Again" : "▶ Play"}
        </button>
        <button className="btn btn-sm btn-outline-secondary" onClick={reset}>Reset</button>
        <span className="text-muted small">Click any layer to learn what it does.</span>
      </div>

      <div className="rm-scene">
        {renderStack("sender")}

        <div className="rm-medium">
          {onWire && <div key={step} className="rm-packet" />}
        </div>

        {renderStack("receiver")}
      </div>

      <div className="rm-status">
        <strong>Status:</strong> {statusText}
        {headerStack.length > 0 && step < totalSteps && (
          <div className="mt-2 small text-muted">
            Headers currently attached: {headerStack.map((l) => l.name).join(" → ")}
          </div>
        )}
      </div>

      {selectedLayer && (
        <div className="card shadow-sm rm-info-panel">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-start">
              <h6 className="mb-1" style={{ color: selectedLayer.color }}>{selectedLayer.name} Layer</h6>
              <button type="button" className="btn-close" onClick={() => setSelectedLayer(null)} />
            </div>
            <p className="mb-1 small">{selectedLayer.desc}</p>
            <p className="mb-0 small text-muted"><strong>Example protocols:</strong> {selectedLayer.protocols}</p>
          </div>
        </div>
      )}
    </div>
  );
}