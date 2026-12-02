import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";

/**
 * NetworkTopology (pages/NetworkTopology.js)
 * -------------------------------------------------
 * A real, working 3D network topology view for the Secure Campus Network
 * CSP project. Built with pure CSS 3D transforms (perspective + preserve-3d)
 * so it needs zero extra npm installs — no three.js required.
 *
 * Features:
 *   - Auto-rotating 3D scene (drag to rotate manually, pauses auto-rotate)
 *   - Switchable topology type: Star, Bus, Ring, Mesh, Tree, Hybrid
 *   - Every node shows a device icon and pulses gently with a glow
 *   - Click any device to see its type + IP address
 *   - "Send packet" animates a glowing dot travelling between two
 *     connected devices through the 3D scene
 */

const PC_COUNT = 5;
const PC_COLOR = "#3ddc84";
const ROUTER_COLOR = "#ff5c5c";
const SWITCH_COLOR = "#4da6ff";
const TERM_COLOR = "#9aa5b1";
const RADIUS = 190;

const ICONS = {
  Router: "🌐",
  Switch: "🔀",
  Computer: "💻",
  Terminator: "⏚",
};

const TOPOLOGY_INFO = {
  star: "Every device connects directly to one central hub. A single cable failure only knocks out that device, but the hub is a single point of failure.",
  bus: "All devices share one backbone cable with a terminator at each end. Simple and cheap, but a break anywhere can take down the whole segment.",
  ring: "Devices form a closed loop, each one linked to its two neighbours. Data passes device to device around the ring.",
  mesh: "Every device connects directly to every other device. Highly fault-tolerant since there are multiple paths, at the cost of a lot more cabling.",
  tree: "Devices are arranged in a hierarchy — a root device branches out to switches, which branch out to end devices. Easy to expand, but a failure high up affects everything below it.",
  hybrid: "Combines two or more topologies — here, two star clusters joined by a shared backbone link. Common in real campus networks connecting separate buildings.",
};

// Builds the NODES/LINKS pair for a given topology type in 3D space
// (x, y, z). Kept as a pure function so switching topology at runtime
// just recomputes this instead of needing six hardcoded constants.
// Every topology includes a Router as the gateway to the outside world.
function buildTopology(topologyType) {
  const nodes = {};
  const links = [];

  if (topologyType === "star") {
    nodes.router = { label: "Router R1", type: "Router", ip: "10.0.0.254", color: ROUTER_COLOR, x: 0, y: -230, z: 0 };
    nodes.hub = { label: "Central Switch", type: "Switch", ip: "10.0.0.1", color: SWITCH_COLOR, x: 0, y: -90, z: 0 };
    links.push(["router", "hub"]);

    for (let i = 0; i < PC_COUNT; i++) {
      const angle = (i / PC_COUNT) * Math.PI * 2 - Math.PI / 2;
      const id = `pc${i + 1}`;
      nodes[id] = {
        label: `PC-${i + 1}`,
        type: "Computer",
        ip: `10.0.0.${10 + i}`,
        color: PC_COLOR,
        x: Math.cos(angle) * RADIUS,
        y: 110,
        z: Math.sin(angle) * RADIUS * 0.6,
      };
      links.push(["hub", id]);
    }
  }

  if (topologyType === "ring" || topologyType === "mesh") {
    nodes.router = { label: "Router R1", type: "Router", ip: "10.0.0.254", color: ROUTER_COLOR, x: 0, y: -190, z: 0 };

    for (let i = 0; i < PC_COUNT; i++) {
      const angle = (i / PC_COUNT) * Math.PI * 2 - Math.PI / 2;
      const id = `pc${i + 1}`;
      nodes[id] = {
        label: `PC-${i + 1}`,
        type: "Computer",
        ip: `10.0.0.${10 + i}`,
        color: PC_COLOR,
        x: Math.cos(angle) * RADIUS,
        y: 0,
        z: Math.sin(angle) * RADIUS * 0.6,
      };
    }
    links.push(["router", "pc1"]);

    if (topologyType === "ring") {
      for (let i = 0; i < PC_COUNT; i++) {
        links.push([`pc${i + 1}`, `pc${((i + 1) % PC_COUNT) + 1}`]);
      }
    } else {
      for (let i = 1; i <= PC_COUNT; i++) {
        for (let j = i + 1; j <= PC_COUNT; j++) {
          links.push([`pc${i}`, `pc${j}`]);
        }
      }
    }
  }

  if (topologyType === "bus") {
    const spacing = 130;
    const startX = -(spacing * (PC_COUNT - 1)) / 2;

    nodes.termA = { label: "Terminator", type: "Terminator", ip: "-", color: TERM_COLOR, x: startX - spacing, y: 0, z: 0 };
    nodes.termB = { label: "Terminator", type: "Terminator", ip: "-", color: TERM_COLOR, x: startX + spacing * PC_COUNT, y: 0, z: 0 };
    nodes.router = { label: "Router R1", type: "Router", ip: "10.0.0.254", color: ROUTER_COLOR, x: startX - spacing, y: -170, z: 0 };
    links.push(["router", "termA"]);

    let prevId = "termA";
    for (let i = 0; i < PC_COUNT; i++) {
      const id = `pc${i + 1}`;
      nodes[id] = {
        label: `PC-${i + 1}`,
        type: "Computer",
        ip: `10.0.0.${10 + i}`,
        color: PC_COLOR,
        x: startX + i * spacing,
        y: 0,
        z: 0,
      };
      links.push([prevId, id]);
      prevId = id;
    }
    links.push([prevId, "termB"]);
  }

  if (topologyType === "tree") {
    nodes.router = { label: "Router R1", type: "Router", ip: "10.0.0.254", color: ROUTER_COLOR, x: 0, y: -260, z: 0 };
    nodes.swA = { label: "Switch A", type: "Switch", ip: "10.0.0.2", color: SWITCH_COLOR, x: -180, y: -100, z: 40 };
    nodes.swB = { label: "Switch B", type: "Switch", ip: "10.0.0.3", color: SWITCH_COLOR, x: 180, y: -100, z: -40 };
    links.push(["router", "swA"], ["router", "swB"]);

    nodes.pc1 = { label: "PC-1", type: "Computer", ip: "10.0.0.10", color: PC_COLOR, x: -280, y: 100, z: 80 };
    nodes.pc2 = { label: "PC-2", type: "Computer", ip: "10.0.0.11", color: PC_COLOR, x: -100, y: 100, z: -20 };
    nodes.pc3 = { label: "PC-3", type: "Computer", ip: "10.0.0.12", color: PC_COLOR, x: 100, y: 100, z: 80 };
    nodes.pc4 = { label: "PC-4", type: "Computer", ip: "10.0.0.13", color: PC_COLOR, x: 280, y: 100, z: -20 };
    links.push(["swA", "pc1"], ["swA", "pc2"], ["swB", "pc3"], ["swB", "pc4"]);
  }

  if (topologyType === "hybrid") {
    nodes.router = { label: "Router R1", type: "Router", ip: "10.0.0.254", color: ROUTER_COLOR, x: 0, y: -260, z: 0 };
    nodes.swA = { label: "Switch A", type: "Switch", ip: "10.0.0.2", color: SWITCH_COLOR, x: -220, y: -80, z: 40 };
    nodes.swB = { label: "Switch B", type: "Switch", ip: "10.0.0.3", color: SWITCH_COLOR, x: 220, y: -80, z: -40 };
    links.push(["router", "swA"], ["swA", "swB"]);

    nodes.pc1 = { label: "PC-1", type: "Computer", ip: "10.0.0.10", color: PC_COLOR, x: -320, y: 110, z: 100 };
    nodes.pc2 = { label: "PC-2", type: "Computer", ip: "10.0.0.11", color: PC_COLOR, x: -140, y: 110, z: -80 };
    nodes.pc3 = { label: "PC-3", type: "Computer", ip: "10.0.0.12", color: PC_COLOR, x: 140, y: 110, z: 100 };
    nodes.pc4 = { label: "PC-4", type: "Computer", ip: "10.0.0.13", color: PC_COLOR, x: 320, y: 110, z: -80 };
    links.push(["swA", "pc1"], ["swA", "pc2"], ["swB", "pc3"], ["swB", "pc4"]);
  }

  return { nodes, links };
}

export default function NetworkTopology() {
  const [topologyType, setTopologyType] = useState("star");
  const { nodes: NODES, links: LINKS } = useMemo(() => buildTopology(topologyType), [topologyType]);

  const containerRef = useRef(null);
  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const nodeRefs = useRef({});
  const lineRefs = useRef({});
  const packetRef = useRef(null);

  const angleRef = useRef(20);
  const tiltRef = useRef(16);
  const zoomRef = useRef(1);
  const pausedRef = useRef(false);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);

  const [selectedNode, setSelectedNode] = useState(null);
  const [linkChoice, setLinkChoice] = useState(0);
  const [sending, setSending] = useState(false);
  const [paused, setPaused] = useState(false);
  const [zoom, setZoom] = useState(1);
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

  const updateLines = useCallback(() => {
    const containerEl = containerRef.current;
    if (!containerEl) return;
    const containerRect = containerEl.getBoundingClientRect();

    LINKS.forEach(([a, b], i) => {
      const elA = nodeRefs.current[a];
      const elB = nodeRefs.current[b];
      const line = lineRefs.current[i];
      if (!elA || !elB || !line) return;

      const rA = elA.getBoundingClientRect();
      const rB = elB.getBoundingClientRect();

      line.setAttribute("x1", rA.left + rA.width / 2 - containerRect.left);
      line.setAttribute("y1", rA.top + rA.height / 2 - containerRect.top);
      line.setAttribute("x2", rB.left + rB.width / 2 - containerRect.left);
      line.setAttribute("y2", rB.top + rB.height / 2 - containerRect.top);
    });
  }, [LINKS]);

  // Reset selection whenever the topology type changes. We deliberately
  // do NOT clear nodeRefs/lineRefs here — React already attaches the
  // correct refs for the new layout during this same render, and wiping
  // them afterward would erase them with nothing left to repopulate them.
  useEffect(() => {
    setSelectedNode(null);
    setLinkChoice(0);
  }, [topologyType]);

  // Main render loop: rotates the stage, keeps labels billboarded to
  // face the camera, and keeps the connector lines glued to node centers.
  useEffect(() => {
    let raf;
    const tick = () => {
      if (!draggingRef.current && !pausedRef.current) {
        angleRef.current += 0.25;
      }
      const angle = angleRef.current;
      const tilt = tiltRef.current;

      if (stageRef.current) {
        stageRef.current.style.transform = `rotateX(${tilt}deg) rotateY(${angle}deg) scale(${zoomRef.current})`;
      }

      Object.values(nodeRefs.current).forEach((el) => {
        if (!el) return;
        const billboard = el.querySelector(".nt-billboard");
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

  // Drag-to-rotate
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

  const togglePause = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
  };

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

  const sendPacket = () => {
    if (sending) return;
    const link = LINKS[linkChoice];
    if (!link) return;
    const [a, b] = link;
    const p1 = NODES[a];
    const p2 = NODES[b];
    const el = packetRef.current;
    if (!el || !p1 || !p2) return;

    setSending(true);
    el.style.opacity = "1";

    const duration = 1100;
    const start = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const x = p1.x + (p2.x - p1.x) * t;
      const y = p1.y + (p2.y - p1.y) * t;
      const z = p1.z + (p2.z - p1.z) * t;
      el.style.transform = `translate3d(${x}px, ${y}px, ${z}px) translate(-50%, -50%)`;

      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        setTimeout(() => {
          el.style.opacity = "0";
          setSending(false);
        }, 250);
      }
    };
    requestAnimationFrame(step);
  };

  return (
    <div className="nt-wrap">
      <style>{`
        .nt-wrap { user-select: none; }
        .nt-toolbar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
        .nt-hint { font-size: 13px; color: #6c757d; }
        .nt-topology-info { margin: -6px 0 12px; }
        .nt-select { max-width: 260px; }
        .nt-scene {
          position: relative;
          height: 480px;
          perspective: 1400px;
          cursor: grab;
          overflow: hidden;
          border-radius: 18px;
          background: radial-gradient(circle at 50% 25%, #1e293b 0%, #0b1120 75%);
          box-shadow: inset 0 0 80px rgba(77, 166, 255, 0.08);
        }
        .nt-scene:active { cursor: grabbing; }
        .nt-scene:fullscreen { height: 100vh; border-radius: 0; }
        .nt-fullscreen-wrap:fullscreen {
          background: #0b1120;
          padding: 16px;
          display: flex;
          flex-direction: column;
        }
        .nt-fullscreen-wrap:fullscreen .nt-scene {
          flex: 1;
          height: auto;
          border-radius: 0;
        }
        .nt-lines { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }

        /* Bright, glowing, continuously flowing connection lines */
        .nt-link-line {
          stroke: #4da6ff;
          stroke-width: 3.5;
          opacity: 0.9;
          stroke-dasharray: 8 10;
          animation: nt-flow 1.2s linear infinite;
          filter: drop-shadow(0 0 6px rgba(77, 166, 255, 0.9));
        }
        @keyframes nt-flow { to { stroke-dashoffset: -36; } }

        .nt-stage {
          position: absolute; top: 50%; left: 50%;
          width: 0; height: 0;
          transform-style: preserve-3d;
        }
        .nt-node {
          position: absolute; top: 0; left: 0;
          width: 0; height: 0;
          cursor: pointer;
        }
        .nt-glow-ring {
          position: absolute; top: 0; left: 0;
          width: 44px; height: 44px;
          margin: -22px 0 0 -22px;
          border-radius: 50%;
          animation: nt-pulse 2.2s ease-in-out infinite;
        }
        @keyframes nt-pulse {
          0%, 100% { opacity: 0.25; transform: scale(0.85); }
          50% { opacity: 0.55; transform: scale(1.15); }
        }
        .nt-dot {
          position: absolute; top: 0; left: 0;
          width: 26px; height: 26px;
          margin: -13px 0 0 -13px;
          border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.9);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
        }
        .nt-billboard { position: absolute; top: 0; left: 0; }
        .nt-label {
          position: absolute;
          top: 20px; left: 50%;
          transform: translateX(-50%);
          white-space: nowrap;
          font-size: 12px;
          font-weight: 700;
          color: #f1f5f9;
          background: rgba(15, 23, 42, 0.65);
          padding: 2px 8px;
          border-radius: 6px;
        }
        .nt-packet {
          position: absolute; top: 0; left: 0;
          width: 12px; height: 12px;
          border-radius: 50%;
          background: #ffd166;
          box-shadow: 0 0 14px 5px rgba(255, 209, 102, 0.9);
          opacity: 0;
        }
        .nt-info { position: absolute; bottom: 16px; left: 16px; max-width: 260px; z-index: 5; }
      `}</style>

      <div ref={wrapRef} className="nt-fullscreen-wrap">
      <div className="nt-toolbar">
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={togglePause}>
          {paused ? "Resume rotation" : "Pause rotation"}
        </button>

        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={zoomOut}>🔍−</button>
        <span className="nt-hint">{Math.round(zoom * 100)}%</span>
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={zoomIn}>🔍+</button>
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={zoomResetFn}>Reset zoom</button>
        <button type="button" className="btn btn-sm btn-outline-dark" onClick={toggleFullscreen}>
          {isFullscreen ? "🗗 Exit Fullscreen" : "⛶ Fullscreen"}
        </button>

        <div className="btn-group btn-group-sm nt-topology-group" role="group" aria-label="Topology type">
          {["star", "bus", "ring", "mesh", "tree", "hybrid"].map((t) => (
            <button
              key={t}
              type="button"
              className={`btn ${topologyType === t ? "btn-primary" : "btn-outline-primary"}`}
              onClick={() => setTopologyType(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        <span className="nt-hint">Drag to rotate, scroll to zoom</span>

        <select
          className="form-select form-select-sm nt-select"
          value={linkChoice}
          onChange={(e) => setLinkChoice(Number(e.target.value))}
        >
          {LINKS.map(([a, b], i) => (
            <option key={i} value={i}>
              {NODES[a].label} → {NODES[b].label}
            </option>
          ))}
        </select>

        <button type="button" className="btn btn-sm btn-primary" onClick={sendPacket} disabled={sending}>
          {sending ? "Sending..." : "Send packet"}
        </button>
      </div>

      <p className="nt-topology-info small text-muted">{TOPOLOGY_INFO[topologyType]}</p>

      <div className="nt-scene" ref={containerRef}>
        <svg className="nt-lines">
          {LINKS.map((_, i) => (
            <line key={i} ref={(el) => (lineRefs.current[i] = el)} className="nt-link-line" />
          ))}
        </svg>

        <div className="nt-stage" ref={stageRef}>
          {Object.entries(NODES).map(([id, n]) => (
            <div
              key={id}
              ref={(el) => (nodeRefs.current[id] = el)}
              className="nt-node"
              style={{ transform: `translate3d(${n.x}px, ${n.y}px, ${n.z}px)` }}
              onClick={() => setSelectedNode(id)}
            >
              <div className="nt-glow-ring" style={{ background: n.color }} />
              <div className="nt-dot" style={{ background: n.color, boxShadow: `0 0 16px ${n.color}` }}>
                {ICONS[n.type] || "•"}
              </div>
              <div className="nt-billboard">
                <div className="nt-label">{n.label}</div>
              </div>
            </div>
          ))}

          <div className="nt-packet" ref={packetRef} />
        </div>
      </div>

      {selectedNode && (
        <div className="nt-info card shadow-sm">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-start">
              <h6 className="mb-1">
                {ICONS[NODES[selectedNode].type]} {NODES[selectedNode].label}
              </h6>
              <button type="button" className="btn-close" aria-label="Close" onClick={() => setSelectedNode(null)} />
            </div>
            <p className="mb-1 small"><strong>Type:</strong> {NODES[selectedNode].type}</p>
            <p className="mb-0 small"><strong>IP address:</strong> {NODES[selectedNode].ip}</p>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}