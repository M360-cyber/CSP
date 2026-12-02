import React, { useCallback, useEffect, useRef, useState } from "react";

/**
 * ProtocolAnimations.js
 * -------------------------------------------------
 * Animated demonstrations covering 3-4 topics from each of Units III,
 * IV and V of the Computer Networks syllabus. Node/graph-based topics
 * use the same 3D rotating-scene engine as NetworkTopology.js; timeline
 * and sequence-based topics (ALOHA, Channelization, Sliding Window) use
 * a flat animated timeline, since that's the clearer representation for
 * those specific concepts.
 */

// =====================================================
// Reusable 3D scene engine (shared by graph-based demos)
// =====================================================
function Scene3D({ nodes, links, packets, height = 380 }) {
  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const nodeRefs = useRef({});
  const lineRefs = useRef({});

  const angleRef = useRef(25);
  const tiltRef = useRef(14);
  const zoomRef = useRef(1);
  const pausedRef = useRef(false);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);
  const [paused, setPaused] = useState(false);
  const [zoom, setZoom] = useState(1);

  const updateLines = useCallback(() => {
    const containerEl = containerRef.current;
    if (!containerEl) return;
    const containerRect = containerEl.getBoundingClientRect();

    links.forEach((link, i) => {
      const elA = nodeRefs.current[link.a];
      const elB = nodeRefs.current[link.b];
      const line = lineRefs.current[i];
      if (!elA || !elB || !line) return;

      const rA = elA.getBoundingClientRect();
      const rB = elB.getBoundingClientRect();

      line.setAttribute("x1", rA.left + rA.width / 2 - containerRect.left);
      line.setAttribute("y1", rA.top + rA.height / 2 - containerRect.top);
      line.setAttribute("x2", rB.left + rB.width / 2 - containerRect.left);
      line.setAttribute("y2", rB.top + rB.height / 2 - containerRect.top);
    });
  }, [links]);

  useEffect(() => {
    let raf;
    const tick = () => {
      if (!draggingRef.current && !pausedRef.current) {
        angleRef.current += 0.2;
      }
      const angle = angleRef.current;
      const tilt = tiltRef.current;

      if (stageRef.current) {
        stageRef.current.style.transform = `rotateX(${tilt}deg) rotateY(${angle}deg) scale(${zoomRef.current})`;
      }

      Object.values(nodeRefs.current).forEach((el) => {
        if (!el) return;
        const billboard = el.querySelector(".p3d-billboard");
        if (billboard) {
          billboard.style.transform = `rotateY(${-angle}deg) rotateX(${-tilt}deg)`;
        }
      });

      updateLines();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [updateLines]);

  useEffect(() => {
    const getX = (e) => (e.touches ? e.touches[0].clientX : e.clientX);
    const onDown = (e) => {
      draggingRef.current = true;
      lastXRef.current = getX(e);
    };
    const onMove = (e) => {
      if (!draggingRef.current) return;
      const x = getX(e);
      angleRef.current += (x - lastXRef.current) * 0.4;
      lastXRef.current = x;
    };
    const onUp = () => {
      draggingRef.current = false;
    };
    const onWheel = (e) => {
      e.preventDefault();
      const next = Math.min(2.5, Math.max(0.5, zoomRef.current - e.deltaY * 0.001));
      zoomRef.current = next;
      setZoom(next);
    };
    const scene = containerRef.current;
    scene?.addEventListener("mousedown", onDown);
    scene?.addEventListener("touchstart", onDown);
    scene?.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("mousemove", onMove);
    window.addEventListener("touchmove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchend", onUp);
    return () => {
      scene?.removeEventListener("mousedown", onDown);
      scene?.removeEventListener("touchstart", onDown);
      scene?.removeEventListener("wheel", onWheel);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchend", onUp);
    };
  }, []);

  const zoomIn = () => {
    const next = Math.min(2.5, zoomRef.current + 0.2);
    zoomRef.current = next;
    setZoom(next);
  };
  const zoomOut = () => {
    const next = Math.max(0.5, zoomRef.current - 0.2);
    zoomRef.current = next;
    setZoom(next);
  };
  const zoomResetFn = () => {
    zoomRef.current = 1;
    setZoom(1);
  };

  const togglePause = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
  };

  return (
    <div>
      <style>{`
        .p3d-scene {
          position: relative;
          height: ${height}px;
          perspective: 1300px;
          cursor: grab;
          overflow: hidden;
          border-radius: 16px;
          background: radial-gradient(circle at 50% 25%, #1e293b 0%, #0b1120 75%);
          box-shadow: inset 0 0 70px rgba(77,166,255,0.08);
        }
        .p3d-scene:active { cursor: grabbing; }
        .p3d-lines { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
        .p3d-link-line { stroke: #4da6ff; stroke-width: 3; opacity: 0.85; filter: drop-shadow(0 0 6px rgba(77,166,255,0.8)); transition: stroke 0.4s ease; }
        .p3d-stage { position: absolute; top: 50%; left: 50%; width: 0; height: 0; transform-style: preserve-3d; }
        .p3d-node { position: absolute; top: 0; left: 0; width: 0; height: 0; }
        .p3d-glow-ring {
          position: absolute; top: 0; left: 0;
          width: 46px; height: 46px; margin: -23px 0 0 -23px;
          border-radius: 50%;
          animation: p3d-pulse 2.2s ease-in-out infinite;
        }
        @keyframes p3d-pulse { 0%,100% { opacity:0.25; transform:scale(0.85);} 50% { opacity:0.55; transform:scale(1.15);} }
        .p3d-dot {
          position: absolute; top: 0; left: 0;
          width: 30px; height: 30px; margin: -15px 0 0 -15px;
          border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.9);
          display: flex; align-items: center; justify-content: center;
          font-size: 15px;
          transition: background 0.4s ease, box-shadow 0.4s ease;
        }
        .p3d-billboard { position: absolute; top: 0; left: 0; }
        .p3d-label {
          position: absolute; top: 22px; left: 50%; transform: translateX(-50%);
          white-space: nowrap; font-size: 12px; font-weight: 700; color: #f1f5f9;
          background: rgba(15,23,42,0.65); padding: 2px 8px; border-radius: 6px;
          text-align: center;
        }
        .p3d-extra {
          position: absolute; top: 46px; left: 50%; transform: translateX(-50%);
          white-space: nowrap; font-size: 11px; color: #ffd166;
          background: rgba(15,23,42,0.55); padding: 1px 7px; border-radius: 5px;
        }
        .p3d-packet {
          position: absolute; top: 0; left: 0;
          width: 16px; height: 16px; margin: -8px 0 0 -8px;
          border-radius: 50%;
          transition: transform 1.1s linear;
        }
        .p3d-packet-label {
          position: absolute; top: -22px; left: 50%; transform: translateX(-50%);
          white-space: nowrap; font-size: 11px; font-weight: 700; color: #0b1120;
          background: #ffd166; padding: 1px 6px; border-radius: 5px;
        }
      `}</style>

      <div className="d-flex gap-2 mb-2 align-items-center flex-wrap">
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={togglePause}
        >
          {paused ? "Resume rotation" : "Pause rotation"}
        </button>
        <button type="button" className="btn btn-sm btn-outline-light border" onClick={zoomOut} style={{ color: "#334155" }}>
          🔍−
        </button>
        <span className="small text-muted">{Math.round(zoom * 100)}%</span>
        <button type="button" className="btn btn-sm btn-outline-light border" onClick={zoomIn} style={{ color: "#334155" }}>
          🔍+
        </button>
        <button type="button" className="btn btn-sm btn-outline-light border" onClick={zoomResetFn} style={{ color: "#334155" }}>
          Reset zoom
        </button>
        <span className="small text-muted">Scroll to zoom, drag to rotate</span>
      </div>

      <div className="p3d-scene" ref={containerRef}>
          <svg className="p3d-lines">
            {links.map((link, i) => (
              <line
                key={i}
                ref={(el) => (lineRefs.current[i] = el)}
                className="p3d-link-line"
                style={link.color ? { stroke: link.color } : undefined}
              />
            ))}
          </svg>

          <div className="p3d-stage" ref={stageRef}>
            {nodes.map((n) => (
              <div
                key={n.id}
                ref={(el) => (nodeRefs.current[n.id] = el)}
                className="p3d-node"
                style={{ transform: `translate3d(${n.x}px, ${n.y}px, ${n.z}px)` }}
              >
                {n.pulse && <div className="p3d-glow-ring" style={{ background: n.color }} />}
                <div
                  className="p3d-dot"
                  style={{
                    background: n.color,
                    boxShadow: n.pulse ? `0 0 20px ${n.color}` : `0 0 8px ${n.color}`,
                  }}
                >
                  {n.icon}
                </div>
                <div className="p3d-billboard">
                  <div className="p3d-label">{n.label}</div>
                  {n.extra && <div className="p3d-extra">{n.extra}</div>}
                </div>
              </div>
            ))}

            {packets.map((p) => (
              <Packet3D key={p.key} packet={p} />
            ))}
          </div>
        </div>
      </div>
  );
}

function Packet3D({ packet }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.transition = "none";
    el.style.transform = `translate3d(${packet.from.x}px, ${packet.from.y}px, ${packet.from.z}px)`;
    // eslint-disable-next-line no-unused-expressions
    el.offsetHeight;
    requestAnimationFrame(() => {
      el.style.transition = "transform 1.1s linear";
      el.style.transform = `translate3d(${packet.to.x}px, ${packet.to.y}px, ${packet.to.z}px)`;
    });
  }, [packet]);

  return (
    <div ref={ref} className="p3d-packet" style={{ background: packet.color, boxShadow: `0 0 12px 4px ${packet.color}` }}>
      {packet.label && <div className="p3d-packet-label">{packet.label}</div>}
    </div>
  );
}

// =====================================================
// Shared step player + toolbar
// =====================================================
function useStepPlayer(stepCount, intervalMs) {
  const [step, setStep] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef(null);

  const play = () => {
    if (playing) return;
    setPlaying(true);
    setStep((s) => (s >= stepCount - 1 ? 0 : s < 0 ? 0 : s));
    timerRef.current = setInterval(() => {
      setStep((s) => {
        const next = s + 1;
        if (next >= stepCount) {
          clearInterval(timerRef.current);
          setPlaying(false);
          return stepCount - 1;
        }
        return next;
      });
    }, intervalMs);
  };

  const reset = () => {
    clearInterval(timerRef.current);
    setPlaying(false);
    setStep(-1);
  };

  useEffect(() => () => clearInterval(timerRef.current), []);

  return { step, playing, play, reset };
}

function Toolbar({ play, reset, playing }) {
  return (
    <div className="d-flex gap-2 mb-3">
      <button className="btn btn-sm btn-success" onClick={play} disabled={playing}>
        {playing ? "Playing..." : "▶ Play"}
      </button>
      <button className="btn btn-sm btn-outline-secondary" onClick={reset}>Reset</button>
    </div>
  );
}

function StatusBar({ text }) {
  return <div className="alert alert-secondary mt-3 mb-0 small">{text}</div>;
}

// Wraps an ENTIRE animation (description + Play/Reset + 3D scene + status)
// so that going fullscreen includes every control, not just the 3D scene
// itself. This fixes the earlier bug where Play/Reset disappeared in
// fullscreen because only the inner scene was made fullscreen, not the
// controls sitting above it.
function AnimationCard({ children }) {
  const wrapRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onChange = () => {
      setIsFullscreen(document.fullscreenElement === wrapRef.current);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      wrapRef.current?.requestFullscreen?.();
    }
  };

  return (
    <div ref={wrapRef} className="p3d-anim-wrap">
      <style>{`
        .p3d-anim-wrap:fullscreen {
          background: #f8fafc;
          height: 100vh;
          padding: 24px;
          overflow-y: auto;
        }
      `}</style>
      <div className="d-flex justify-content-end mb-2">
        <button type="button" className="btn btn-sm btn-outline-dark" onClick={toggleFullscreen}>
          {isFullscreen ? "🗗 Exit Fullscreen" : "⛶ Fullscreen"}
        </button>
      </div>
      {children}
    </div>
  );
}

function polar(cx, cy, r, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };

}

/* =====================================================================
   UNIT III — Media Access Control
   ===================================================================== */

// ---- 1. CSMA/CD ----
function CsmaCdAnimation() {
  const STEPS = [
    "Idle: both Station A and Station B have data ready to send.",
    "Station A senses the channel is idle and starts transmitting.",
    "Before A's signal arrives, B also senses idle and starts transmitting too.",
    "💥 Collision! The two signals overlap on the shared cable.",
    "Both stations detect the collision and send a jam signal.",
    "Both stations back off for a random time (binary exponential backoff).",
    "Station A's backoff timer finishes first and retransmits.",
    "✅ Station A's frame is transmitted successfully.",
  ];
  const { step, playing, play, reset } = useStepPlayer(STEPS.length, 1400);

  const stationA = { id: "a", x: -260, y: 0, z: 0, icon: "🖥️", color: "#4da6ff", label: "Station A", pulse: [1, 2, 3, 6, 7].includes(step) };
  const stationB = { id: "b", x: 260, y: 0, z: 0, icon: "🖥️", color: "#3ddc84", label: "Station B", pulse: [2, 3].includes(step) };
  if (step === 4) { stationA.extra = "JAM!"; stationB.extra = "JAM!"; }
  if (step === 5) { stationA.extra = "backoff: 2 units"; stationB.extra = "backoff: 5 units"; }

  const links = [{ a: "a", b: "b", color: step === 3 ? "#ff5c5c" : "#4da6ff" }];
  const packets = [];
  if (step === 1 || step === 2 || step === 3) packets.push({ key: `a-mid-${step}`, from: { x: -260, y: 0, z: 0 }, to: { x: 0, y: 0, z: 0 }, color: "#4da6ff", label: "signal" });
  if (step === 2 || step === 3) packets.push({ key: `b-mid-${step}`, from: { x: 260, y: 0, z: 0 }, to: { x: 0, y: 0, z: 0 }, color: "#3ddc84", label: "signal" });
  if (step >= 6) packets.push({ key: `retry-${step}`, from: { x: -260, y: 0, z: 0 }, to: { x: 260, y: 0, z: 0 }, color: "#4da6ff", label: "frame" });

  return (
    <AnimationCard>
      <p className="text-muted small mb-3">How Ethernet detects and recovers from collisions on a shared cable.</p>
      <Toolbar play={play} reset={reset} playing={playing} />
      <Scene3D nodes={[stationA, stationB]} links={links} packets={packets} />
      {step === 3 && <div className="text-center text-danger fw-bold mt-2" style={{ fontSize: "28px" }}>💥</div>}
      <StatusBar text={step >= 0 ? `Step ${step + 1}: ${STEPS[step]}` : "Click Play to start."} />
    </AnimationCard>
  );
}

// ---- 2. ALOHA (Pure vs Slotted) ----
function AlohaAnimation() {
  const TOTAL_TICKS = 55; // represents time 0.0 to 5.5 in 0.1 steps
  const pureAttempts = [
    { station: "A", start: 3, len: 8, collide: false, color: "#4da6ff" },
    { station: "B", start: 10, len: 8, collide: true, color: "#3ddc84" },
    { station: "C", start: 14, len: 8, collide: true, color: "#ff8c42" },
    { station: "A", start: 30, len: 8, collide: false, color: "#4da6ff" },
    { station: "C", start: 42, len: 8, collide: false, color: "#ff8c42" },
  ];
  const slottedAttempts = [
    { station: "A", start: 0, len: 10, collide: false, color: "#4da6ff" },
    { station: "B", start: 10, len: 10, collide: false, color: "#3ddc84" },
    { station: "C", start: 20, len: 10, collide: false, color: "#ff8c42" },
    { station: "A", start: 30, len: 10, collide: false, color: "#4da6ff" },
    { station: "C", start: 30, len: 10, collide: true, color: "#ff8c42" },
    { station: "B", start: 40, len: 10, collide: false, color: "#3ddc84" },
  ];

  const [tick, setTick] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef(null);

  const play = () => {
    if (playing) return;
    setPlaying(true);
    setTick((t) => (t >= TOTAL_TICKS ? 0 : t < 0 ? 0 : t));
    timerRef.current = setInterval(() => {
      setTick((t) => {
        const next = t + 1;
        if (next > TOTAL_TICKS) {
          clearInterval(timerRef.current);
          setPlaying(false);
          return TOTAL_TICKS;
        }
        return next;
      });
    }, 90);
  };
  const reset = () => {
    clearInterval(timerRef.current);
    setPlaying(false);
    setTick(-1);
  };
  useEffect(() => () => clearInterval(timerRef.current), []);

  const renderTimeline = (attempts, slotted) => (
    <div style={{ background: "#0b1120", borderRadius: "10px", padding: "14px", position: "relative", height: "90px" }}>
      {slotted &&
        Array.from({ length: 6 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: `${(i * 10 / TOTAL_TICKS) * 100}%`, top: 0, bottom: 0, width: "1px", background: "#334155" }} />
        ))}
      {attempts.map((a, i) => {
        const visible = tick >= a.start;
        const isColliding = a.collide && tick >= a.start;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${(a.start / TOTAL_TICKS) * 100}%`,
              width: `${(a.len / TOTAL_TICKS) * 100}%`,
              top: "20px",
              height: "26px",
              background: visible ? (isColliding ? "#ff5c5c" : a.color) : "transparent",
              border: visible ? "2px solid rgba(255,255,255,0.6)" : "none",
              borderRadius: "5px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#0b1120",
              fontWeight: 700,
              fontSize: "11px",
              transition: "background 0.3s ease",
            }}
          >
            {visible ? (isColliding ? "💥" : a.station) : ""}
          </div>
        );
      })}
      {tick >= 0 && (
        <div
          style={{
            position: "absolute",
            left: `${(Math.min(tick, TOTAL_TICKS) / TOTAL_TICKS) * 100}%`,
            top: 0, bottom: 0, width: "2px", background: "#ffd166",
          }}
        />
      )}
    </div>
  );

  return (
    <AnimationCard>
      <p className="text-muted small mb-3">Pure ALOHA lets stations transmit whenever they like — Slotted ALOHA forces transmissions to align to time slots, cutting the collision window in half.</p>
      <Toolbar play={play} reset={reset} playing={playing} />

      <div className="mb-2 fw-bold small">Pure ALOHA (transmit any time)</div>
      {renderTimeline(pureAttempts, false)}

      <div className="mb-2 mt-3 fw-bold small">Slotted ALOHA (transmit only at slot boundaries)</div>
      {renderTimeline(slottedAttempts, true)}

      <StatusBar text={
        tick < 0
          ? "Click Play to watch stations attempt transmission over time."
          : "Notice: Pure ALOHA collides whenever any two frames overlap even partially. Slotted ALOHA only collides when two stations pick the exact same slot."
      } />
    </AnimationCard>
  );
}

// ---- 3. Token Passing ----
function TokenPassingAnimation() {
  const STATION_COUNT = 4;
  const positions = Array.from({ length: STATION_COUNT }).map((_, i) => polar(0, 0, 200, (i / STATION_COUNT) * 360 - 90));
  const STEPS_PER_STATION = 2; // hold token, then transmit
  const totalSteps = STATION_COUNT * STEPS_PER_STATION;
  const { step, playing, play, reset } = useStepPlayer(totalSteps, 1300);

  const holderIndex = step >= 0 ? Math.floor(step / STEPS_PER_STATION) % STATION_COUNT : -1;
  const isTransmitPhase = step >= 0 && step % STEPS_PER_STATION === 1;
  const prevHolderIndex = step >= 0 ? (holderIndex - 1 + STATION_COUNT) % STATION_COUNT : -1;

  const nodes = positions.map((p, i) => ({
    id: `s${i}`,
    x: p.x, y: p.y, z: 0,
    icon: "🖥️",
    color: i === holderIndex ? "#ffd166" : "#4da6ff",
    label: `Station ${i + 1}`,
    extra: i === holderIndex ? (isTransmitPhase ? "Transmitting..." : "Holds token") : undefined,
    pulse: i === holderIndex,
  }));

  const links = positions.map((_, i) => ({ a: `s${i}`, b: `s${(i + 1) % STATION_COUNT}`, color: "#4da6ff" }));

  const packets = [];
  if (step >= 1 && step % STEPS_PER_STATION === 0) {
    packets.push({
      key: `token-${step}`,
      from: { x: positions[prevHolderIndex].x, y: positions[prevHolderIndex].y, z: 0 },
      to: { x: positions[holderIndex].x, y: positions[holderIndex].y, z: 0 },
      color: "#ffd166",
      label: "token",
    });
  }
  if (isTransmitPhase) {
    const destIndex = (holderIndex + 1) % STATION_COUNT;
    packets.push({
      key: `data-${step}`,
      from: { x: positions[holderIndex].x, y: positions[holderIndex].y, z: 0 },
      to: { x: positions[destIndex].x, y: positions[destIndex].y, z: 0 },
      color: "#3ddc84",
      label: "data",
    });
  }

  const dataDestIndex = (holderIndex + 1) % STATION_COUNT;
  const caption = step < 0
    ? "Click Play to watch the token circulate around the ring."
    : isTransmitPhase
    ? `Station ${holderIndex + 1} holds the token and sends its data along the ring to Station ${dataDestIndex + 1}.`
    : `The token moves to Station ${holderIndex + 1}.`;

  return (
    <AnimationCard>
      <p className="text-muted small mb-3">Only the station holding the token may transmit — this guarantees no collisions, unlike CSMA/CD.</p>
      <Toolbar play={play} reset={reset} playing={playing} />
      <Scene3D nodes={nodes} links={links} packets={packets} />
      <StatusBar text={caption} />
    </AnimationCard>
  );
}

// ---- 4. Channelization: TDMA / FDMA / CDMA ----
function ChannelizationAnimation() {
  const [activeSlot, setActiveSlot] = useState(0);
  const [running, setRunning] = useState(false);
  const timerRef = useRef(null);

  const start = () => {
    if (running) return;
    setRunning(true);
    timerRef.current = setInterval(() => {
      setActiveSlot((s) => (s + 1) % 3);
    }, 900);
  };
  const stop = () => {
    clearInterval(timerRef.current);
    setRunning(false);
    setActiveSlot(0);
  };
  useEffect(() => () => clearInterval(timerRef.current), []);

  const stationColors = ["#4da6ff", "#3ddc84", "#ff8c42"];
  const stationNames = ["Station A", "Station B", "Station C"];

  return (
    <AnimationCard>
      <p className="text-muted small mb-3">Three ways to let multiple stations share one physical channel without a shared free-for-all.</p>
      <div className="d-flex gap-2 mb-3">
        <button className="btn btn-sm btn-success" onClick={start} disabled={running}>{running ? "Playing..." : "▶ Play"}</button>
        <button className="btn btn-sm btn-outline-secondary" onClick={stop}>Reset</button>
      </div>

      <div style={{ background: "#0b1120", borderRadius: "12px", padding: "18px" }}>
        {/* TDMA */}
        <div className="mb-3">
          <div className="text-white small fw-bold mb-1">TDMA — Time Division (stations take turns using the full channel)</div>
          <div style={{ display: "flex", gap: "4px" }}>
            {[0, 1, 2, 0, 1, 2].map((s, i) => (
              <div key={i} style={{
                flex: 1, height: "34px", borderRadius: "5px",
                background: running && i % 3 === activeSlot ? stationColors[s] : "rgba(255,255,255,0.08)",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#0b1120", fontWeight: 700, fontSize: "11px", transition: "background 0.3s ease",
              }}>
                {stationNames[s].split(" ")[1]}
              </div>
            ))}
          </div>
        </div>

        {/* FDMA */}
        <div className="mb-3">
          <div className="text-white small fw-bold mb-1">FDMA — Frequency Division (each station gets its own frequency band, all at once)</div>
          {stationColors.map((c, i) => (
            <div key={i} style={{
              height: "22px", borderRadius: "5px", marginBottom: "4px",
              background: c, opacity: 0.85,
              display: "flex", alignItems: "center", paddingLeft: "8px",
              color: "#0b1120", fontWeight: 700, fontSize: "11px",
            }}>
              {stationNames[i]} — Freq {i + 1}
            </div>
          ))}
        </div>

        {/* CDMA */}
        <div>
          <div className="text-white small fw-bold mb-1">CDMA — Code Division (all stations share time & frequency, separated by unique codes)</div>
          <div style={{ position: "relative", height: "40px", background: "rgba(255,255,255,0.05)", borderRadius: "5px" }}>
            {stationColors.map((c, i) => (
              <div key={i} style={{
                position: "absolute", top: `${i * 8}px`, left: 0, right: 0, height: "24px",
                background: c, opacity: 0.35, borderRadius: "5px",
                display: "flex", alignItems: "center", paddingLeft: "8px",
                color: "#fff", fontWeight: 700, fontSize: "10px",
              }}>
                Code {String.fromCharCode(65 + i)}: {stationNames[i]}
              </div>
            ))}
          </div>
        </div>
      </div>

      <StatusBar text="TDMA cycles stations through time slots. FDMA gives each station its own frequency simultaneously. CDMA lets everyone transmit at once, separated mathematically by unique spreading codes." />
    </AnimationCard>
  );
}

/* =====================================================================
   UNIT IV — Network Layer
   ===================================================================== */

// ---- 1. Leaky Bucket ----
function LeakyBucketAnimation() {
  const CAPACITY = 8;
  const ARRIVALS = [2, 0, 3, 0, 0, 1, 4, 0, 0, 0, 2, 0, 0, 0, 0];
  const LEAK_RATE = 1;

  const [tick, setTick] = useState(-1);
  const [level, setLevel] = useState(0);
  const [dropped, setDropped] = useState(0);
  const [leaked, setLeaked] = useState(0);
  const [log, setLog] = useState("Click Play to start.");
  const [playing, setPlaying] = useState(false);
  const [arrivedThisTick, setArrivedThisTick] = useState(0);
  const [leakedThisTick, setLeakedThisTick] = useState(false);
  const timerRef = useRef(null);
  const levelRef = useRef(0);

  const step = () => {
    setTick((prevTick) => {
      const t = prevTick + 1;
      if (t >= ARRIVALS.length) {
        clearInterval(timerRef.current);
        setPlaying(false);
        return prevTick;
      }
      const arriving = ARRIVALS[t];
      let newLevel = levelRef.current;
      let msg = `t=${t}: `;
      let didLeak = false;

      if (arriving > 0) {
        const spaceLeft = CAPACITY - newLevel;
        const accepted = Math.min(arriving, spaceLeft);
        const rejected = arriving - accepted;
        newLevel += accepted;
        msg += `${arriving} packet(s) arrived. `;
        if (rejected > 0) {
          setDropped((d) => d + rejected);
          msg += `⚠️ ${rejected} dropped — bucket full!`;
        }
      } else {
        msg += "No new packets.";
      }

      if (newLevel > 0) {
        newLevel -= LEAK_RATE;
        setLeaked((l) => l + LEAK_RATE);
        msg += " 1 packet leaks out at the constant rate.";
        didLeak = true;
      }

      levelRef.current = newLevel;
      setLevel(newLevel);
      setLog(msg + ` Bucket: ${newLevel}/${CAPACITY}`);
      setArrivedThisTick(arriving);
      setLeakedThisTick(didLeak);
      return t;
    });
  };

  const play = () => {
    if (playing) return;
    setPlaying(true);
    timerRef.current = setInterval(step, 1100);
  };
  const reset = () => {
    clearInterval(timerRef.current);
    setPlaying(false);
    setTick(-1);
    setLevel(0);
    levelRef.current = 0;
    setDropped(0);
    setLeaked(0);
    setLog("Click Play to start.");
    setArrivedThisTick(0);
    setLeakedThisTick(false);
  };
  useEffect(() => () => clearInterval(timerRef.current), []);

  const fillPct = Math.round((level / CAPACITY) * 100);
  const bucketColor = fillPct > 80 ? "#ff5c5c" : fillPct > 50 ? "#ffd166" : "#3ddc84";

  const nodes = [
    { id: "in", x: 0, y: -170, z: 0, icon: "📥", color: "#4da6ff", label: "Bursty Arrivals" },
    { id: "bucket", x: 0, y: 0, z: 0, icon: "🪣", color: bucketColor, label: "Bucket", extra: `Level: ${level}/${CAPACITY}`, pulse: leakedThisTick || arrivedThisTick > 0 },
    { id: "out", x: 0, y: 170, z: 0, icon: "🌐", color: "#8c6dfb", label: "Network (constant rate)" },
  ];
  const links = [
    { a: "in", b: "bucket", color: "#4da6ff" },
    { a: "bucket", b: "out", color: "#8c6dfb" },
  ];
  const packets = [];
  if (arrivedThisTick > 0) packets.push({ key: `arrive-${tick}`, from: { x: 0, y: -170, z: 0 }, to: { x: 0, y: 0, z: 0 }, color: "#4da6ff", label: `+${arrivedThisTick}` });
  if (leakedThisTick) packets.push({ key: `leak-${tick}`, from: { x: 0, y: 0, z: 0 }, to: { x: 0, y: 170, z: 0 }, color: "#3ddc84", label: "1 pkt" });

  return (
    <AnimationCard>
      <p className="text-muted small mb-3">Smooths bursty traffic into a constant output rate — excess packets are dropped once the bucket is full.</p>
      <Toolbar play={play} reset={reset} playing={playing} />
      <Scene3D nodes={nodes} links={links} packets={packets} height={440} />
      <div className="row mt-3">
        <div className="col-md-8"><div className="alert alert-secondary mb-0 small">{log}</div></div>
        <div className="col-md-4">
          <div className="small"><strong className="text-success">Leaked:</strong> {leaked}</div>
          <div className="small"><strong className="text-danger">Dropped:</strong> {dropped}</div>
        </div>
      </div>
    </AnimationCard>
  );
}

// ---- 2. Token Bucket ----
function TokenBucketAnimation() {
  const CAPACITY = 6; // max tokens the bucket can hold
  const TOKEN_RATE = 1; // tokens added per tick
  const ARRIVALS = [0, 0, 3, 0, 0, 0, 5, 0, 0, 0, 2, 0, 0, 0, 0]; // packets wanting to send

  const [tick, setTick] = useState(-1);
  const [tokens, setTokens] = useState(0);
  const [sent, setSent] = useState(0);
  const [queued, setQueued] = useState(0);
  const [log, setLog] = useState("Click Play to start.");
  const [playing, setPlaying] = useState(false);
  const [burstSentThisTick, setBurstSentThisTick] = useState(0);
  const timerRef = useRef(null);
  const tokensRef = useRef(0);
  const queuedRef = useRef(0);

  const step = () => {
    setTick((prevTick) => {
      const t = prevTick + 1;
      if (t >= ARRIVALS.length) {
        clearInterval(timerRef.current);
        setPlaying(false);
        return prevTick;
      }

      // Add a token this tick (up to capacity)
      tokensRef.current = Math.min(CAPACITY, tokensRef.current + TOKEN_RATE);

      // New packets join the queue
      queuedRef.current += ARRIVALS[t];

      // Send as many queued packets as we have tokens for (this is what allows BURSTS)
      const canSend = Math.min(tokensRef.current, queuedRef.current);
      tokensRef.current -= canSend;
      queuedRef.current -= canSend;

      setTokens(tokensRef.current);
      setQueued(queuedRef.current);
      setSent((s) => s + canSend);
      setBurstSentThisTick(canSend);

      let msg = `t=${t}: +1 token added. `;
      if (ARRIVALS[t] > 0) msg += `${ARRIVALS[t]} packet(s) arrived. `;
      msg += canSend > 0 ? `${canSend} packet(s) sent using available tokens (burst allowed).` : "No tokens available to send right now.";
      setLog(msg);

      return t;
    });
  };

  const play = () => {
    if (playing) return;
    setPlaying(true);
    timerRef.current = setInterval(step, 1100);
  };
  const reset = () => {
    clearInterval(timerRef.current);
    setPlaying(false);
    setTick(-1);
    setTokens(0);
    tokensRef.current = 0;
    setQueued(0);
    queuedRef.current = 0;
    setSent(0);
    setBurstSentThisTick(0);
    setLog("Click Play to start.");
  };
  useEffect(() => () => clearInterval(timerRef.current), []);

  const nodes = [
    { id: "clock", x: -180, y: -160, z: 0, icon: "⏱️", color: "#8c6dfb", label: "Token Generator" },
    { id: "bucket", x: 0, y: 0, z: 0, icon: "🪙", color: "#ffd166", label: "Token Bucket", extra: `Tokens: ${tokens}/${CAPACITY}`, pulse: tick >= 0 },
    { id: "queue", x: 180, y: -160, z: 0, icon: "📦", color: "#4da6ff", label: "Packet Queue", extra: `Waiting: ${queued}` },
    { id: "out", x: 0, y: 170, z: 0, icon: "🌐", color: "#3ddc84", label: "Network" },
  ];
  const links = [
    { a: "clock", b: "bucket", color: "#8c6dfb" },
    { a: "queue", b: "bucket", color: "#4da6ff" },
    { a: "bucket", b: "out", color: "#3ddc84" },
  ];
  const packets = [];
  if (tick >= 0) packets.push({ key: `token-${tick}`, from: { x: -180, y: -160, z: 0 }, to: { x: 0, y: 0, z: 0 }, color: "#8c6dfb", label: "+1 token" });
  if (burstSentThisTick > 0) packets.push({ key: `sent-${tick}`, from: { x: 0, y: 0, z: 0 }, to: { x: 0, y: 170, z: 0 }, color: "#3ddc84", label: `${burstSentThisTick} sent` });

  return (
    <AnimationCard>
      <p className="text-muted small mb-3">Unlike the Leaky Bucket, Token Bucket allows bursts — packets can be sent immediately if enough tokens have accumulated.</p>
      <Toolbar play={play} reset={reset} playing={playing} />
      <Scene3D nodes={nodes} links={links} packets={packets} height={440} />
      <div className="row mt-3">
        <div className="col-md-8"><div className="alert alert-secondary mb-0 small">{log}</div></div>
        <div className="col-md-4"><div className="small"><strong className="text-success">Total sent:</strong> {sent}</div></div>
      </div>
    </AnimationCard>
  );
}

// ---- 3. Distance Vector Routing ----
function DistanceVectorAnimation() {
  const STEPS = [
    "Initial state: each router only knows the direct cost to its neighbors.",
    "Router A shares its distance vector with B and C.",
    "Router B updates its table using A's info, then shares its vector with A and C.",
    "Router C updates its table using B's info, then shares its vector with A and B.",
    "✅ After a few rounds of exchange, all routers converge on the shortest paths.",
  ];
  const { step, playing, play, reset } = useStepPlayer(STEPS.length, 1600);

  const distances = [
    { A: "0", B: "∞", C: "∞" },
    { A: "0", B: "4", C: "∞" },
    { A: "0", B: "4", C: "6" },
    { A: "0", B: "4", C: "5" },
    { A: "0", B: "4", C: "5" },
  ][Math.max(step, 0)];

  const pos = { a: { x: 0, y: -180, z: 0 }, b: { x: -220, y: 120, z: 0 }, c: { x: 220, y: 120, z: 0 } };

  const nodes = [
    { id: "a", ...pos.a, icon: "🌐", color: "#4da6ff", label: "Router A", extra: `To B:${distances.B} C:${distances.C}`, pulse: step === 1 },
    { id: "b", ...pos.b, icon: "🌐", color: "#3ddc84", label: "Router B", pulse: step === 2 },
    { id: "c", ...pos.c, icon: "🌐", color: "#ff8c42", label: "Router C", pulse: step === 3 },
  ];
  const links = [
    { a: "a", b: "b", color: "#4da6ff" },
    { a: "a", b: "c", color: "#4da6ff" },
    { a: "b", b: "c", color: "#4da6ff" },
  ];
  const packets = [];
  if (step === 1) {
    packets.push({ key: `ab-${step}`, from: pos.a, to: pos.b, color: "#4da6ff", label: "vector" });
    packets.push({ key: `ac-${step}`, from: pos.a, to: pos.c, color: "#4da6ff", label: "vector" });
  }
  if (step === 2) {
    packets.push({ key: `ba-${step}`, from: pos.b, to: pos.a, color: "#3ddc84", label: "vector" });
    packets.push({ key: `bc-${step}`, from: pos.b, to: pos.c, color: "#3ddc84", label: "vector" });
  }
  if (step === 3) {
    packets.push({ key: `ca-${step}`, from: pos.c, to: pos.a, color: "#ff8c42", label: "vector" });
    packets.push({ key: `cb-${step}`, from: pos.c, to: pos.b, color: "#ff8c42", label: "vector" });
  }

  return (
    <AnimationCard>
      <p className="text-muted small mb-3">Each router periodically shares what it knows with its neighbors, until the whole network converges on the shortest paths.</p>
      <Toolbar play={play} reset={reset} playing={playing} />
      <Scene3D nodes={nodes} links={links} packets={packets} />
      <StatusBar text={step >= 0 ? `Step ${step + 1}: ${STEPS[step]}` : "Click Play to start."} />
    </AnimationCard>
  );
}

// ---- 4. Flooding ----
function FloodingAnimation() {
  const STEPS = [
    "Source S wants to broadcast a packet to the whole network.",
    "S floods the packet to all of its direct neighbors: A and B.",
    "A and B forward the packet onward to their neighbors (except back to S).",
    "C receives duplicate copies from both A and B — a hop-count or sequence number stops it forwarding forever.",
    "✅ Every node has received the packet. Flooding guarantees delivery, at the cost of duplicate traffic.",
  ];
  const { step, playing, play, reset } = useStepPlayer(STEPS.length, 1600);

  const pos = {
    s: { x: -260, y: 0, z: 0 },
    a: { x: -60, y: -140, z: 0 },
    b: { x: -60, y: 140, z: 0 },
    c: { x: 160, y: 0, z: 0 },
    d: { x: 320, y: 140, z: 0 },
  };

  const nodes = [
    { id: "s", ...pos.s, icon: "📡", color: "#ffd166", label: "Source S", pulse: step === 0 },
    { id: "a", ...pos.a, icon: "🖥️", color: "#4da6ff", label: "Node A", pulse: step === 1 },
    { id: "b", ...pos.b, icon: "🖥️", color: "#4da6ff", label: "Node B", pulse: step === 1 },
    { id: "c", ...pos.c, icon: "🖥️", color: "#3ddc84", label: "Node C", pulse: step === 2 || step === 3 },
    { id: "d", ...pos.d, icon: "🖥️", color: "#ff8c42", label: "Node D", pulse: step >= 2 },
  ];
  const links = [
    { a: "s", b: "a", color: "#4da6ff" },
    { a: "s", b: "b", color: "#4da6ff" },
    { a: "a", b: "c", color: "#4da6ff" },
    { a: "b", b: "c", color: "#4da6ff" },
    { a: "b", b: "d", color: "#4da6ff" },
    { a: "c", b: "d", color: "#4da6ff" },
  ];
  const packets = [];
  if (step === 1) {
    packets.push({ key: `sa-${step}`, from: pos.s, to: pos.a, color: "#ffd166", label: "packet" });
    packets.push({ key: `sb-${step}`, from: pos.s, to: pos.b, color: "#ffd166", label: "packet" });
  }
  if (step === 2) {
    packets.push({ key: `ac-${step}`, from: pos.a, to: pos.c, color: "#4da6ff", label: "packet" });
    packets.push({ key: `bc-${step}`, from: pos.b, to: pos.c, color: "#4da6ff", label: "packet" });
    packets.push({ key: `bd-${step}`, from: pos.b, to: pos.d, color: "#4da6ff", label: "packet" });
  }
  if (step === 3) {
    packets.push({ key: `cd-${step}`, from: pos.c, to: pos.d, color: "#3ddc84", label: "packet (dup)" });
  }

  return (
    <AnimationCard>
      <p className="text-muted small mb-3">One of the simplest routing algorithms: forward a packet to every neighbor except where it came from.</p>
      <Toolbar play={play} reset={reset} playing={playing} />
      <Scene3D nodes={nodes} links={links} packets={packets} />
      <StatusBar text={step >= 0 ? `Step ${step + 1}: ${STEPS[step]}` : "Click Play to start."} />
    </AnimationCard>
  );
}

/* =====================================================================
   UNIT V — Transport & Application Layer
   ===================================================================== */

// ---- 1. TCP Three-Way Handshake ----
function TcpHandshakeAnimation() {
  const STEPS = [
    { label: "SYN (seq=100)", text: "Client sends SYN with an initial sequence number to request a connection." },
    { label: "SYN-ACK (seq=300, ack=101)", text: "Server acknowledges and sends its own SYN with its sequence number." },
    { label: "ACK (ack=301)", text: "Client acknowledges the server's SYN. Connection is now established." },
  ];
  const { step, playing, play, reset } = useStepPlayer(STEPS.length, 1300);
  const established = step === STEPS.length - 1;

  const client = { id: "client", x: -260, y: 0, z: 0, icon: "💻", color: established ? "#3ddc84" : "#4da6ff", label: "Client", pulse: step >= 0 };
  const server = { id: "server", x: 260, y: 0, z: 0, icon: "🖥️", color: established ? "#3ddc84" : "#ff8c42", label: "Server", pulse: step >= 0 };
  const links = [{ a: "client", b: "server", color: established ? "#3ddc84" : "#4da6ff" }];
  const packets = [];
  if (step === 0) packets.push({ key: "syn", from: { x: -260, y: 0, z: 0 }, to: { x: 260, y: 0, z: 0 }, color: "#ffd166", label: STEPS[0].label });
  if (step === 1) packets.push({ key: "synack", from: { x: 260, y: 0, z: 0 }, to: { x: -260, y: 0, z: 0 }, color: "#ffd166", label: STEPS[1].label });
  if (step === 2) packets.push({ key: "ack", from: { x: -260, y: 0, z: 0 }, to: { x: 260, y: 0, z: 0 }, color: "#ffd166", label: STEPS[2].label });

  return (
    <AnimationCard>
      <p className="text-muted small mb-3">How a reliable TCP connection is established before any data flows.</p>
      <Toolbar play={play} reset={reset} playing={playing} />
      <Scene3D nodes={[client, server]} links={links} packets={packets} />
      {established && <div className="text-center text-success fw-bold mt-2">✅ Connection Established — ready for data transfer</div>}
      <StatusBar text={step >= 0 ? `Step ${step + 1}: ${STEPS[step].text}` : "Click Play to start the handshake."} />
    </AnimationCard>
  );
}

// ---- 2. TCP Connection Termination (4-way) ----
function TcpTerminationAnimation() {
  const STEPS = [
    { from: "client", to: "server", label: "FIN", text: "Client has no more data to send — it sends FIN." },
    { from: "server", to: "client", label: "ACK", text: "Server acknowledges the client's FIN." },
    { from: "server", to: "client", label: "FIN", text: "Server also finishes sending its data and sends its own FIN." },
    { from: "client", to: "server", label: "ACK", text: "Client acknowledges — connection is now fully closed." },
  ];
  const { step, playing, play, reset } = useStepPlayer(STEPS.length, 1300);
  const closed = step === STEPS.length - 1;

  const client = { id: "client", x: -260, y: 0, z: 0, icon: "💻", color: closed ? "#9aa5b1" : "#4da6ff", label: "Client", pulse: step >= 0 };
  const server = { id: "server", x: 260, y: 0, z: 0, icon: "🖥️", color: closed ? "#9aa5b1" : "#ff8c42", label: "Server", pulse: step >= 0 };
  const links = [{ a: "client", b: "server", color: closed ? "#9aa5b1" : "#ff5c5c" }];
  const packets = [];
  if (step >= 0) {
    const s = STEPS[step];
    const from = s.from === "client" ? { x: -260, y: 0, z: 0 } : { x: 260, y: 0, z: 0 };
    const to = s.from === "client" ? { x: 260, y: 0, z: 0 } : { x: -260, y: 0, z: 0 };
    packets.push({ key: `t-${step}`, from, to, color: "#ffd166", label: s.label });
  }

  return (
    <AnimationCard>
      <p className="text-muted small mb-3">Closing a TCP connection takes four messages — each side closes its own direction independently.</p>
      <Toolbar play={play} reset={reset} playing={playing} />
      <Scene3D nodes={[client, server]} links={links} packets={packets} />
      {closed && <div className="text-center text-secondary fw-bold mt-2">🔒 Connection Closed</div>}
      <StatusBar text={step >= 0 ? `Step ${step + 1}: ${STEPS[step].text}` : "Click Play to start the teardown."} />
    </AnimationCard>
  );
}

// ---- 3. Sliding Window (TCP Flow Control) ----
function SlidingWindowAnimation() {
  const TOTAL_SEGMENTS = 10;
  const WINDOW_SIZE = 4;

  const [ackedUpTo, setAckedUpTo] = useState(-1); // index of last acked segment
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef(null);

  const play = () => {
    if (playing) return;
    setPlaying(true);
    timerRef.current = setInterval(() => {
      setAckedUpTo((a) => {
        const next = a + 1;
        if (next >= TOTAL_SEGMENTS - WINDOW_SIZE) {
          clearInterval(timerRef.current);
          setPlaying(false);
          return TOTAL_SEGMENTS - WINDOW_SIZE;
        }
        return next;
      });
    }, 1000);
  };
  const reset = () => {
    clearInterval(timerRef.current);
    setPlaying(false);
    setAckedUpTo(-1);
  };
  useEffect(() => () => clearInterval(timerRef.current), []);

  const windowStart = ackedUpTo + 1;
  const windowEnd = windowStart + WINDOW_SIZE - 1;

  return (
    <AnimationCard>
      <p className="text-muted small mb-3">TCP only allows a limited number of unacknowledged segments "in flight" at once. As ACKs arrive, the window slides forward.</p>
      <Toolbar play={play} reset={reset} playing={playing} />

      <div style={{ background: "#0b1120", borderRadius: "12px", padding: "20px" }}>
        <div className="d-flex gap-2 justify-content-center flex-wrap">
          {Array.from({ length: TOTAL_SEGMENTS }).map((_, i) => {
            let bg = "rgba(255,255,255,0.08)"; // not sent yet
            let text = "#94a3b8";
            if (i <= ackedUpTo) { bg = "#3ddc84"; text = "#0b1120"; }
            else if (i >= windowStart && i <= windowEnd) { bg = "#ffd166"; text = "#0b1120"; }
            return (
              <div key={i} style={{
                width: "46px", height: "46px", borderRadius: "8px",
                background: bg, color: text, fontWeight: 700,
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "background 0.4s ease",
                border: i >= windowStart && i <= windowEnd ? "2px solid #fff" : "none",
              }}>
                {i}
              </div>
            );
          })}
        </div>
        <div className="d-flex justify-content-center gap-4 mt-3 small text-white">
          <span><span style={{ background: "#3ddc84", padding: "2px 8px", borderRadius: "4px", color: "#0b1120" }}>■</span> Acknowledged</span>
          <span><span style={{ background: "#ffd166", padding: "2px 8px", borderRadius: "4px", color: "#0b1120" }}>■</span> In window (sent, unacked)</span>
          <span><span style={{ background: "rgba(255,255,255,0.15)", padding: "2px 8px", borderRadius: "4px" }}>■</span> Not yet sent</span>
        </div>
      </div>

      <StatusBar text={
        ackedUpTo < 0
          ? "Click Play — the sender transmits a full window of segments, then slides forward as ACKs arrive."
          : windowEnd >= TOTAL_SEGMENTS - 1
          ? "✅ All segments delivered and acknowledged."
          : `ACK received for segment ${ackedUpTo}. Window slides to cover segments ${windowStart}-${windowEnd}.`
      } />
    </AnimationCard>
  );
}

// ---- 4. DNS Resolution ----
function DnsResolutionAnimation() {
  const STEPS = [
    { from: "client", to: "resolver", label: "Query: example.com?", text: "Client asks its local DNS Resolver for the IP address of example.com." },
    { from: "resolver", to: "root", label: "Query: .com?", text: "Resolver doesn't know it, so it asks a Root Server." },
    { from: "root", to: "resolver", label: "Referral: ask .com TLD", text: "Root Server doesn't have the answer either, but points to the .com TLD server." },
    { from: "resolver", to: "tld", label: "Query: example.com?", text: "Resolver asks the TLD server." },
    { from: "tld", to: "resolver", label: "Referral: ask Authoritative", text: "TLD server points to the Authoritative server for example.com." },
    { from: "resolver", to: "auth", label: "Query: example.com?", text: "Resolver asks the Authoritative server directly." },
    { from: "auth", to: "resolver", label: "Answer: 93.184.216.34", text: "Authoritative server returns the actual IP address." },
    { from: "resolver", to: "client", label: "Answer: 93.184.216.34", text: "✅ Resolver caches the answer and returns the IP to the Client." },
  ];
  const { step, playing, play, reset } = useStepPlayer(STEPS.length, 1200);

  const pos = {
    client: { x: -380, y: 0, z: 0 },
    resolver: { x: -140, y: 0, z: 0 },
    root: { x: 140, y: -140, z: 0 },
    tld: { x: 140, y: 0, z: 0 },
    auth: { x: 140, y: 140, z: 0 },
  };

  const nodes = [
    { id: "client", ...pos.client, icon: "💻", color: "#4da6ff", label: "Client", pulse: step === 0 || step === 7 },
    { id: "resolver", ...pos.resolver, icon: "🧭", color: "#ffd166", label: "Local Resolver", pulse: step >= 0 },
    { id: "root", ...pos.root, icon: "🌐", color: "#ff8c42", label: "Root Server", pulse: step === 1 || step === 2 },
    { id: "tld", ...pos.tld, icon: "🌐", color: "#3ddc84", label: ".com TLD Server", pulse: step === 3 || step === 4 },
    { id: "auth", ...pos.auth, icon: "🌐", color: "#8c6dfb", label: "Authoritative Server", pulse: step === 5 || step === 6 },
  ];
  const links = [
    { a: "client", b: "resolver", color: "#4da6ff" },
    { a: "resolver", b: "root", color: "#ff8c42" },
    { a: "resolver", b: "tld", color: "#3ddc84" },
    { a: "resolver", b: "auth", color: "#8c6dfb" },
  ];
  const packets = [];
  if (step >= 0) {
    const s = STEPS[step];
    packets.push({ key: `dns-${step}`, from: pos[s.from], to: pos[s.to], color: "#ffd166", label: s.label });
  }

  return (
    <AnimationCard>
      <p className="text-muted small mb-3">How a domain name gets translated into an IP address, one referral at a time.</p>
      <Toolbar play={play} reset={reset} playing={playing} />
      <Scene3D nodes={nodes} links={links} packets={packets} height={420} />
      <StatusBar text={step >= 0 ? `Step ${step + 1}: ${STEPS[step].text}` : "Click Play to resolve example.com."} />
    </AnimationCard>
  );
}

/* =====================================================================
   UNIT I — Network Fundamentals
   ===================================================================== */

// ---- 1. Network Types: LAN vs MAN vs WAN ----
function NetworkTypesAnimation() {
  const [active, setActive] = useState(null);
  const types = [
    { id: "lan", icon: "🏢", title: "LAN", subtitle: "Local Area Network", range: "Up to ~1 km", example: "A single office, school, or home network.", size: 90, color: "#4da6ff" },
    { id: "man", icon: "🏙️", title: "MAN", subtitle: "Metropolitan Area Network", range: "A few km to ~50 km", example: "Cable TV network across a whole city.", size: 150, color: "#3ddc84" },
    { id: "wan", icon: "🌍", title: "WAN", subtitle: "Wide Area Network", range: "Countries / continents", example: "The internet itself, connecting networks worldwide.", size: 220, color: "#ff8c42" },
  ];

  return (
    <AnimationCard>
      <p className="text-muted small mb-3">The same networking ideas, just at very different physical scales.</p>
      <div style={{ background: "#0b1120", borderRadius: "14px", padding: "24px", display: "flex", justifyContent: "space-around", alignItems: "flex-end", flexWrap: "wrap", gap: "16px" }}>
        {types.map((t) => (
          <div key={t.id} style={{ textAlign: "center", cursor: "pointer" }} onClick={() => setActive(t.id)}>
            <div
              style={{
                width: t.size, height: t.size, borderRadius: "50%",
                border: `3px solid ${t.color}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "28px", margin: "0 auto",
                boxShadow: active === t.id ? `0 0 25px ${t.color}` : `0 0 10px ${t.color}55`,
                transition: "box-shadow 0.3s ease",
                background: "rgba(255,255,255,0.03)",
              }}
            >
              {t.icon}
            </div>
            <div className="text-white fw-bold mt-2">{t.title}</div>
            <div className="text-muted small">{t.subtitle}</div>
          </div>
        ))}
      </div>
      <StatusBar text={
        active
          ? (() => { const t = types.find((x) => x.id === active); return `${t.title} (${t.subtitle}) — typical range: ${t.range}. Example: ${t.example}`; })()
          : "Click any circle to see details. Notice how the circle size represents the relative geographic coverage."
      } />
    </AnimationCard>
  );
}

// ---- 2. Guided Media: Twisted Pair vs Coaxial vs Fiber Optic ----
function GuidedMediaAnimation() {
  const [running, setRunning] = useState(false);
  const [tick, setTick] = useState(0);
  const timerRef = useRef(null);

  const start = () => {
    if (running) return;
    setRunning(true);
    timerRef.current = setInterval(() => setTick((t) => t + 1), 60);
  };
  const stop = () => {
    clearInterval(timerRef.current);
    setRunning(false);
    setTick(0);
  };
  useEffect(() => () => clearInterval(timerRef.current), []);

  const media = [
    { name: "Twisted Pair Cable", speedFactor: 1, color: "#ff8c42", note: "Cheap, used for telephone lines & basic Ethernet. Most prone to interference." },
    { name: "Coaxial Cable", speedFactor: 1.8, color: "#4da6ff", note: "Better shielding than twisted pair, used for cable TV & older Ethernet." },
    { name: "Fiber Optic Cable", speedFactor: 4, color: "#3ddc84", note: "Uses light, not electricity — fastest, longest range, immune to electrical interference." },
  ];

  return (
    <AnimationCard>
      <p className="text-muted small mb-3">Three ways to physically wire a network — watch the relative signal speed.</p>
      <div className="d-flex gap-2 mb-3">
        <button className="btn btn-sm btn-success" onClick={start} disabled={running}>{running ? "Playing..." : "▶ Play"}</button>
        <button className="btn btn-sm btn-outline-secondary" onClick={stop}>Reset</button>
      </div>
      <div style={{ background: "#0b1120", borderRadius: "12px", padding: "20px" }}>
        {media.map((m, i) => {
          const pos = ((tick * m.speedFactor) % 100);
          return (
            <div key={i} className="mb-4">
              <div className="text-white small fw-bold mb-1">{m.name}</div>
              <div style={{ position: "relative", height: "18px", background: "#1e293b", borderRadius: "9px", overflow: "hidden" }}>
                <div style={{
                  position: "absolute", top: "2px", left: `${pos}%`, width: "14px", height: "14px",
                  borderRadius: "50%", background: m.color, boxShadow: `0 0 10px ${m.color}`,
                  transition: running ? "none" : "left 0.3s ease",
                }} />
              </div>
              <div className="text-muted small mt-1">{m.note}</div>
            </div>
          );
        })}
      </div>
      <StatusBar text="Fiber optic carries light pulses instead of electrical signals — that's why it's dramatically faster and unaffected by electromagnetic interference." />
    </AnimationCard>
  );
}

// ---- 3. Unguided Media: Wireless Broadcast ----
function UnguidedMediaAnimation() {
  const [pulses, setPulses] = useState([]);
  const [running, setRunning] = useState(false);
  const timerRef = useRef(null);
  const idRef = useRef(0);

  const start = () => {
    if (running) return;
    setRunning(true);
    timerRef.current = setInterval(() => {
      idRef.current += 1;
      setPulses((p) => [...p.slice(-4), idRef.current]);
    }, 900);
  };
  const stop = () => {
    clearInterval(timerRef.current);
    setRunning(false);
    setPulses([]);
  };
  useEffect(() => () => clearInterval(timerRef.current), []);

  return (
    <AnimationCard>
      <p className="text-muted small mb-3">Unlike guided media, wireless signals broadcast outward in all directions — any receiver in range can pick them up.</p>
      <div className="d-flex gap-2 mb-3">
        <button className="btn btn-sm btn-success" onClick={start} disabled={running}>{running ? "Broadcasting..." : "▶ Play"}</button>
        <button className="btn btn-sm btn-outline-secondary" onClick={stop}>Reset</button>
      </div>
      <div style={{ position: "relative", height: "300px", background: "#0b1120", borderRadius: "14px", overflow: "hidden" }}>
        <style>{`
          @keyframes ua-ripple {
            from { width: 0; height: 0; opacity: 0.9; }
            to { width: 500px; height: 500px; opacity: 0; }
          }
          .ua-ripple {
            position: absolute; top: 50%; left: 50%;
            border: 2px solid #4da6ff; border-radius: 50%;
            transform: translate(-50%, -50%);
            animation: ua-ripple 2s ease-out forwards;
          }
        `}</style>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", fontSize: "36px", zIndex: 2 }}>📡</div>
        {pulses.map((id) => <div key={id} className="ua-ripple" />)}

        {[[15, 20], [85, 25], [12, 80], [88, 78], [50, 12]].map(([x, y], i) => (
          <div key={i} style={{ position: "absolute", left: `${x}%`, top: `${y}%`, fontSize: "24px", transform: "translate(-50%,-50%)" }}>
            📱
          </div>
        ))}
      </div>
      <StatusBar text="Radio, microwave, and infrared all work this way — one transmission can reach every receiver within range at once, unlike a guided cable which only connects specific points." />
    </AnimationCard>
  );
}

/* =====================================================================
   UNIT II — Data Link Layer
   ===================================================================== */

// ---- 1. Framing: Fixed-size vs Variable-size (byte stuffing) ----
function FramingAnimation() {
  const rawBits = "1011 0110 1101 0011 1110 0101";
  const [step, setStep] = useState(-1);
  const { playing, play, reset } = useStepPlayer(2, 1400);

  return (
    <AnimationCard>
      <p className="text-muted small mb-3">The Data Link layer must mark where one frame ends and the next begins.</p>
      <div className="d-flex gap-2 mb-3">
        <button className="btn btn-sm btn-success" onClick={() => { play(); setStep((s) => (s >= 1 ? 0 : s + 1)); }}>▶ Play</button>
        <button className="btn btn-sm btn-outline-secondary" onClick={() => { reset(); setStep(-1); }}>Reset</button>
      </div>

      <div style={{ background: "#0b1120", borderRadius: "12px", padding: "20px" }}>
        <div className="text-white small fw-bold mb-2">Raw bit stream (no boundaries):</div>
        <div className="text-white mb-4" style={{ fontFamily: "monospace", fontSize: "16px", letterSpacing: "2px" }}>{rawBits}</div>

        <div className="text-white small fw-bold mb-2">Fixed-size Framing (e.g. exactly 4 bits per frame):</div>
        <div className="d-flex gap-2 mb-4 flex-wrap">
          {["1011", "0110", "1101", "0011", "1110", "0101"].map((chunk, i) => (
            <div key={i} style={{
              padding: "8px 12px", borderRadius: "6px", background: "#4da6ff", color: "#0b1120",
              fontFamily: "monospace", fontWeight: 700,
              opacity: step >= 0 ? 1 : 0.3, transition: "opacity 0.4s ease",
            }}>
              {chunk}
            </div>
          ))}
        </div>

        <div className="text-white small fw-bold mb-2">Variable-size Framing (flag bytes mark boundaries):</div>
        <div className="d-flex gap-1 flex-wrap align-items-center">
          {["FLAG", "1011011", "FLAG", "11010011111001", "FLAG", "01", "FLAG"].map((chunk, i) => (
            <div key={i} style={{
              padding: "8px 10px", borderRadius: "6px",
              background: chunk === "FLAG" ? "#ff8c42" : "#3ddc84",
              color: "#0b1120", fontFamily: "monospace", fontWeight: 700, fontSize: "13px",
              opacity: step >= 1 ? 1 : 0.3, transition: "opacity 0.4s ease",
            }}>
              {chunk}
            </div>
          ))}
        </div>
      </div>

      <StatusBar text={
        step < 0 ? "Click Play to see how raw bits get divided into frames." :
        step === 0 ? "Fixed-size framing: every frame is exactly the same length — simple, but wastes space if the actual data is shorter." :
        "Variable-size framing: special FLAG bytes mark where each frame starts and ends, so frames can be any length. If data itself contains the flag pattern, bit/byte stuffing is used to escape it."
      } />
    </AnimationCard>
  );
}

// ---- 2. Stop-and-Wait ARQ ----
function StopAndWaitAnimation() {
  const STEPS = [
    "Sender transmits Frame 0 and starts a timer.",
    "Frame 0 arrives safely. Receiver sends ACK 0.",
    "Sender receives ACK 0 and sends Frame 1.",
    "⚠️ Frame 1 is lost in the network!",
    "Sender's timer expires — no ACK received. It retransmits Frame 1.",
    "✅ Frame 1 arrives this time. Receiver sends ACK 1.",
  ];
  const { step, playing, play, reset } = useStepPlayer(STEPS.length, 1400);

  const sender = { id: "sender", x: -260, y: 0, z: 0, icon: "💻", color: "#4da6ff", label: "Sender", pulse: step >= 0 };
  const receiver = { id: "receiver", x: 260, y: 0, z: 0, icon: "🖥️", color: "#3ddc84", label: "Receiver", pulse: step >= 0 };
  const links = [{ a: "sender", b: "receiver", color: step === 3 ? "#ff5c5c" : "#4da6ff" }];

  const packets = [];
  if (step === 0) packets.push({ key: "f0", from: { x: -260, y: 0, z: 0 }, to: { x: 260, y: 0, z: 0 }, color: "#ffd166", label: "Frame 0" });
  if (step === 1) packets.push({ key: "a0", from: { x: 260, y: 0, z: 0 }, to: { x: -260, y: 0, z: 0 }, color: "#3ddc84", label: "ACK 0" });
  if (step === 2) packets.push({ key: "f1", from: { x: -260, y: 0, z: 0 }, to: { x: 260, y: 0, z: 0 }, color: "#ffd166", label: "Frame 1" });
  if (step === 3) packets.push({ key: "f1lost", from: { x: -260, y: 0, z: 0 }, to: { x: 0, y: 0, z: 0 }, color: "#ff5c5c", label: "Frame 1 (lost)" });
  if (step === 4) packets.push({ key: "f1retry", from: { x: -260, y: 0, z: 0 }, to: { x: 260, y: 0, z: 0 }, color: "#ffd166", label: "Frame 1 (retry)" });
  if (step === 5) packets.push({ key: "a1", from: { x: 260, y: 0, z: 0 }, to: { x: -260, y: 0, z: 0 }, color: "#3ddc84", label: "ACK 1" });

  return (
    <AnimationCard>
      <p className="text-muted small mb-3">The simplest reliable protocol: send one frame, wait for its ACK, then send the next. A timeout triggers a retransmit if the ACK never arrives.</p>
      <Toolbar play={play} reset={reset} playing={playing} />
      <Scene3D nodes={[sender, receiver]} links={links} packets={packets} />
      <StatusBar text={step >= 0 ? `Step ${step + 1}: ${STEPS[step]}` : "Click Play to start."} />
    </AnimationCard>
  );
}

// ---- 3. Sliding Window: Go-Back-N vs Selective Repeat ----
function GoBackNVsSelectiveRepeatAnimation() {
  const TOTAL = 8;
  const LOST_FRAME = 3;
  const [phase, setPhase] = useState(-1); // -1 idle, 0 sending, 1 lost detected, 2 recovering, 3 done
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef(null);

  const play = () => {
    if (playing) return;
    setPlaying(true);
    setPhase(0);
    let p = 0;
    timerRef.current = setInterval(() => {
      p += 1;
      if (p > 3) {
        clearInterval(timerRef.current);
        setPlaying(false);
        setPhase(3);
        return;
      }
      setPhase(p);
    }, 1500);
  };
  const reset = () => {
    clearInterval(timerRef.current);
    setPlaying(false);
    setPhase(-1);
  };
  useEffect(() => () => clearInterval(timerRef.current), []);

  const frame = (i, retransmitted, lost) => (
    <div key={i} style={{
      width: "40px", height: "40px", borderRadius: "6px",
      background: lost ? "#ff5c5c" : retransmitted ? "#ffd166" : "#3ddc84",
      color: "#0b1120", fontWeight: 700,
      display: "flex", alignItems: "center", justifyContent: "center",
      opacity: phase >= 0 ? 1 : 0.3, transition: "all 0.3s ease",
    }}>
      {i}
    </div>
  );

  return (
    <AnimationCard>
      <p className="text-muted small mb-3">Both let multiple frames be "in flight" at once — but they recover very differently when one frame is lost.</p>
      <div className="d-flex gap-2 mb-3">
        <button className="btn btn-sm btn-success" onClick={play} disabled={playing}>{playing ? "Playing..." : "▶ Play"}</button>
        <button className="btn btn-sm btn-outline-secondary" onClick={reset}>Reset</button>
      </div>

      <div style={{ background: "#0b1120", borderRadius: "12px", padding: "20px" }}>
        <div className="text-white fw-bold small mb-2">Go-Back-N: frame {LOST_FRAME} is lost</div>
        <div className="d-flex gap-2 mb-2">
          {Array.from({ length: TOTAL }).map((_, i) =>
            frame(i, phase >= 2 && i >= LOST_FRAME, phase === 1 && i === LOST_FRAME)
          )}
        </div>
        <div className="text-muted small mb-4">
          {phase < 1 ? "Sending frames 0-7..." :
           phase === 1 ? `Frame ${LOST_FRAME} lost — receiver discards everything after it too.` :
           `Sender must resend frame ${LOST_FRAME} AND every frame after it (${LOST_FRAME}-${TOTAL - 1}), even though they arrived fine the first time.`}
        </div>

        <div className="text-white fw-bold small mb-2">Selective Repeat: frame {LOST_FRAME} is lost</div>
        <div className="d-flex gap-2 mb-2">
          {Array.from({ length: TOTAL }).map((_, i) =>
            frame(i, phase >= 2 && i === LOST_FRAME, phase === 1 && i === LOST_FRAME)
          )}
        </div>
        <div className="text-muted small">
          {phase < 1 ? "Sending frames 0-7..." :
           phase === 1 ? `Frame ${LOST_FRAME} lost — but the receiver buffers the frames that arrived after it.` :
           `Sender only resends the one missing frame (${LOST_FRAME}). Much more efficient use of bandwidth.`}
        </div>
      </div>
    </AnimationCard>
  );
}

// ---- 4. Error Detection: CRC / Checksum ----
function CrcChecksumAnimation() {
  const DATA = "1010 1100 0110";
  const CHECKSUM = "0100";
  const [step, setStep] = useState(-1);
  const [corrupt, setCorrupt] = useState(false);
  const { playing, play: playRaw, reset: resetRaw } = useStepPlayer(3, 1400);

  const play = () => { playRaw(); setStep((s) => (s >= 2 ? 0 : s + 1)); };
  const reset = () => { resetRaw(); setStep(-1); setCorrupt(false); };

  const receivedChecksumMatches = !corrupt;

  return (
    <AnimationCard>
      <p className="text-muted small mb-3">Before sending, the sender computes a checksum/CRC from the data. The receiver recomputes it — if the two don't match, the frame was corrupted in transit.</p>
      <div className="d-flex gap-2 mb-3 align-items-center">
        <button className="btn btn-sm btn-success" onClick={play}>▶ Play</button>
        <button className="btn btn-sm btn-outline-secondary" onClick={reset}>Reset</button>
        <div className="form-check ms-3">
          <input className="form-check-input" type="checkbox" checked={corrupt} onChange={(e) => setCorrupt(e.target.checked)} id="corruptCheck" />
          <label className="form-check-label small" htmlFor="corruptCheck">Simulate a bit error during transmission</label>
        </div>
      </div>

      <div style={{ background: "#0b1120", borderRadius: "12px", padding: "20px", color: "#e2e8f0", fontFamily: "monospace" }}>
        <div className="mb-2"><strong className="text-info">Sender:</strong> Data = {DATA}</div>
        {step >= 0 && <div className="mb-2"><strong className="text-warning">Computed Checksum:</strong> {CHECKSUM}</div>}
        {step >= 1 && (
          <div className="mb-2">
            <strong className="text-success">Transmitted:</strong> {DATA} | {CHECKSUM}
            {corrupt && <span className="text-danger"> (a bit flips in transit ⚡)</span>}
          </div>
        )}
        {step >= 2 && (
          <div>
            <div className="mb-1"><strong className="text-info">Receiver recomputes checksum from received data:</strong> {corrupt ? "0111" : CHECKSUM}</div>
            <div className={`fw-bold ${receivedChecksumMatches ? "text-success" : "text-danger"}`}>
              {receivedChecksumMatches ? "✅ Match — data accepted as error-free." : "❌ Mismatch — error detected! Frame is discarded/retransmission requested."}
            </div>
          </div>
        )}
      </div>

      <StatusBar text={
        step < 0 ? "Click Play (optionally check the box first) to see error detection in action." :
        "CRC works the same way but uses polynomial division for much stronger error detection than a simple checksum."
      } />
    </AnimationCard>
  );
}

/* =====================================================================
   PAGE: two-level tabs (Unit -> Topic)
   ===================================================================== */

const UNITS = {
  unit1: {
    label: "Network Fundamentals",
    topics: {
      types: { label: "LAN vs MAN vs WAN", component: NetworkTypesAnimation },
      guided: { label: "Guided Media", component: GuidedMediaAnimation },
      unguided: { label: "Unguided Media", component: UnguidedMediaAnimation },
    },
  },
  unit2: {
    label: "Data Link Layer",
    topics: {
      framing: { label: "Framing", component: FramingAnimation },
      stopwait: { label: "Stop-and-Wait ARQ", component: StopAndWaitAnimation },
      window: { label: "Go-Back-N vs Selective Repeat", component: GoBackNVsSelectiveRepeatAnimation },
      crc: { label: "CRC / Checksum", component: CrcChecksumAnimation },
    },
  },
  unit3: {
    label: "Media Access Control",
    topics: {
      csmacd: { label: "CSMA/CD", component: CsmaCdAnimation },
      aloha: { label: "ALOHA", component: AlohaAnimation },
      token: { label: "Token Passing", component: TokenPassingAnimation },
      channel: { label: "TDMA/FDMA/CDMA", component: ChannelizationAnimation },
    },
  },
  unit4: {
    label: "Network Layer",
    topics: {
      leaky: { label: "Leaky Bucket", component: LeakyBucketAnimation },
      tokenbucket: { label: "Token Bucket", component: TokenBucketAnimation },
      dv: { label: "Distance Vector", component: DistanceVectorAnimation },
      flooding: { label: "Flooding", component: FloodingAnimation },
    },
  },
  unit5: {
    label: "Transport & Application Layer",
    topics: {
      handshake: { label: "TCP Handshake", component: TcpHandshakeAnimation },
      termination: { label: "TCP Termination", component: TcpTerminationAnimation },
      window: { label: "Sliding Window", component: SlidingWindowAnimation },
      dns: { label: "DNS Resolution", component: DnsResolutionAnimation },
    },
  },
};

const UNIT_ICONS = {
  unit1: "🔌",
  unit2: "🔗",
  unit3: "📡",
  unit4: "🌐",
  unit5: "🚀",
};

export default function ProtocolAnimations() {
  const [unitKey, setUnitKey] = useState("unit3");
  const unit = UNITS[unitKey];
  const topicKeys = Object.keys(unit.topics);
  const [topicKey, setTopicKey] = useState(topicKeys[0]);

  const changeUnit = (key) => {
    setUnitKey(key);
    setTopicKey(Object.keys(UNITS[key].topics)[0]);
  };

  const Comp = unit.topics[topicKey].component;
  const totalTopics = Object.values(UNITS).reduce((sum, u) => sum + Object.keys(u.topics).length, 0);

  return (
    <div className="container py-4" style={{ maxWidth: "1000px" }}>
      <style>{`
        .pa-header {
          background: linear-gradient(135deg, #0b1120 0%, #1e293b 100%);
          border-radius: 18px;
          padding: 28px 32px;
          margin-bottom: 24px;
          color: #fff;
        }
        .pa-badge {
          display: inline-block;
          background: rgba(77,166,255,0.15);
          border: 1px solid rgba(77,166,255,0.4);
          color: #4da6ff;
          font-size: 12.5px;
          font-weight: 600;
          padding: 4px 12px;
          border-radius: 20px;
          margin-top: 10px;
        }
        .pa-unit-tabs {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin-bottom: 14px;
        }
        .pa-unit-tab {
          border: none;
          border-radius: 12px;
          padding: 10px 18px;
          font-weight: 600;
          font-size: 13.5px;
          background: #f1f5f9;
          color: #334155;
          transition: all 0.2s ease;
          cursor: pointer;
        }
        .pa-unit-tab.active {
          background: #0b1120;
          color: #fff;
          box-shadow: 0 4px 12px rgba(11,17,32,0.25);
        }
        .pa-unit-tab:hover:not(.active) {
          background: #e2e8f0;
        }
        .pa-topic-tabs {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin-bottom: 22px;
        }
        .pa-topic-tab {
          border: 1.5px solid #cbd5e1;
          border-radius: 20px;
          padding: 6px 16px;
          font-size: 13px;
          font-weight: 600;
          background: #fff;
          color: #475569;
          transition: all 0.2s ease;
          cursor: pointer;
        }
        .pa-topic-tab.active {
          background: #4da6ff;
          border-color: #4da6ff;
          color: #fff;
        }
        .pa-topic-tab:hover:not(.active) {
          border-color: #4da6ff;
          color: #4da6ff;
        }
        .pa-content-card {
          border: 1px solid #e2e8f0;
          border-radius: 18px;
          box-shadow: 0 8px 28px rgba(15,23,42,0.08);
          overflow: hidden;
        }
        .pa-content-header {
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
          padding: 18px 26px;
        }
        .pa-content-body {
          padding: 24px 26px 26px;
        }
      `}</style>

      <div className="pa-header">
        <h3 className="fw-bold mb-1">🎬 Protocol Animations</h3>
        <p className="mb-0" style={{ color: "#cbd5e1" }}>
          Interactive, step-by-step animations covering key topics from the Computer Networks syllabus.
        </p>
        <span className="pa-badge">{totalTopics} interactive animations</span>
      </div>

      <div className="pa-unit-tabs">
        {Object.entries(UNITS).map(([key, u]) => (
          <button
            key={key}
            className={`pa-unit-tab ${unitKey === key ? "active" : ""}`}
            onClick={() => changeUnit(key)}
          >
            {UNIT_ICONS[key]} {u.label}
          </button>
        ))}
      </div>

      <div className="pa-topic-tabs">
        {topicKeys.map((key) => (
          <button
            key={key}
            className={`pa-topic-tab ${topicKey === key ? "active" : ""}`}
            onClick={() => setTopicKey(key)}
          >
            {unit.topics[key].label}
          </button>
        ))}
      </div>

      <div className="pa-content-card">
        <div className="pa-content-header">
          <h5 className="fw-bold mb-0">{unit.topics[topicKey].label}</h5>
        </div>
        <div className="pa-content-body">
          <Comp key={`${unitKey}-${topicKey}`} />
        </div>
      </div>
    </div>
  );
}