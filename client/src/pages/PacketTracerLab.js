import React, { useEffect, useMemo, useRef, useState } from "react";
import API from "../services/api";
import { useLocation, useNavigate } from "react-router-dom";

function PacketTracerLab() {

  // =====================================================
  // Get logged-in user (to check admin status)
  // =====================================================
  let user = null;
  try {
    const storedUser = localStorage.getItem("user");
    if (storedUser) user = JSON.parse(storedUser);
  } catch (err) {
    console.error("Unable to read user:", err);
  }
  const isAdmin = user?.role === "admin";

  // =====================================================
  // Config templates (fetched from the database so admins
  // can edit them; students see them read-only)
  // =====================================================
  const [configurations, setConfigurations] = useState({});
  const [configMeta, setConfigMeta] = useState({});
  const [configsLoading, setConfigsLoading] = useState(true);
  const [editingConfig, setEditingConfig] = useState(false);
  const [editText, setEditText] = useState("");
  const [savingConfig, setSavingConfig] = useState(false);
  const [configMessage, setConfigMessage] = useState("");

  const loadConfigurations = () => {
    setConfigsLoading(true);
    API.get("/config-templates")
      .then((response) => {
        if (response.data.success) {
          setConfigurations(response.data.templates);
          setConfigMeta(response.data.meta || {});
        }
      })
      .catch((err) => {
        console.error("Unable to load config templates:", err);
      })
      .finally(() => setConfigsLoading(false));
  };

  useEffect(() => {
    loadConfigurations();
  }, []);

  const startEditing = () => {
    setEditText(configurations[selectedDevice] || "");
    setConfigMessage("");
    setEditingConfig(true);
  };

  const cancelEditing = () => {
    setEditingConfig(false);
  };

  const saveConfig = async () => {
    setSavingConfig(true);
    setConfigMessage("");
    try {
      const response = await API.put(`/config-templates/${encodeURIComponent(selectedDevice)}`, {
        configText: editText,
      });
      if (response.data.success) {
        setConfigurations((prev) => ({ ...prev, [selectedDevice]: editText }));
        setConfigMeta((prev) => ({ ...prev, [selectedDevice]: response.data.meta }));
        setEditingConfig(false);
        setConfigMessage("✅ Configuration updated successfully.");
      }
    } catch (err) {
      setConfigMessage(err.response?.data?.message || "Unable to save configuration.");
    } finally {
      setSavingConfig(false);
    }
  };

  const [selectedDevice, setSelectedDevice] =
    useState("Router");

  const [device, setDevice] =
    useState("PC");

  const [sourceIP, setSourceIP] =
    useState("192.168.10.10");

  const [destinationIP, setDestinationIP] =
    useState("192.168.40.10");

  const [pingResult, setPingResult] =
    useState("Successful");

  const [description, setDescription] =
    useState("");

  const [testResult, setTestResult] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [pinging, setPinging] =
    useState(false);

  const [pingOutput, setPingOutput] =
    useState("");




  /*
  ========================================
  SAVE NETWORK TEST
  ========================================
  */

  // =====================================================
  // Run a REAL ping (server actually pings destinationIP)
  // =====================================================
  // Last ping/test that should be drawn on the campus diagram
  const [trace, setTrace] = useState(null);
  // "single" = one path, "fanin" = every device sends to the destination at once, "all" = every pair
  const navigate = useNavigate();
  const location = useLocation();
  const replayDone = useRef(false);

  // open the AI Troubleshooter with this failed test already filled in
  const diagnoseFailure = (t) => {
    const m = /^192\.168\.(\d+)\./.exec((t.src || "").trim());
    const vlanNum = m && [10, 20, 30, 40].includes(Number(m[1])) ? m[1] : "";
    const knownResults = ["Successful", "Request timed out", "Destination host unreachable"];
    navigate("/troubleshooting", {
      state: {
        autoAnalyze: true,
        device: t.device,
        problem: `${t.device} ${t.src} cannot ping ${t.dst}. Ping result: ${t.result}.`,
        ipAddress: t.src,
        subnetMask: "255.255.255.0",
        vlan: vlanNum ? `VLAN ${vlanNum}` : "",
        pingResult: knownResults.includes(t.result) ? t.result : "",
      },
    });
  };

  // ---- devices the user adds to / deletes from the topology ----
  const [extraDevices, setExtraDevices] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("campusExtraDevices") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch (e) {
      return [];
    }
  });
  const nodes = useMemo(() => buildNodes(extraDevices), [extraDevices]);

  useEffect(() => {
    try {
      localStorage.setItem("campusExtraDevices", JSON.stringify(extraDevices));
    } catch (e) {
      /* storage unavailable - topology just won't persist */
    }
  }, [extraDevices]);

  const [newKind, setNewKind] = useState("pc");
  const [newName, setNewName] = useState("");
  const [newParent, setNewParent] = useState(2);
  const [newIP, setNewIP] = useState("");
  const [topoMsg, setTopoMsg] = useState("");

  const addDevice = () => {
    const vlan = SWITCH_VLAN[newParent];
    if (extraDevices.filter((d) => d.parent === newParent).length >= MAX_EXTRA_PER_SWITCH) {
      setTopoMsg(`Each switch can hold up to ${MAX_EXTRA_PER_SWITCH} added devices.`);
      return;
    }
    const used = new Set([...BASE_IPS, ...extraDevices.map((d) => d.ip)]);
    let ip = newIP.trim();
    if (!ip) {
      for (let h = 11; h <= 254; h++) {
        const candidate = `192.168.${vlan}.${h}`;
        if (!used.has(candidate)) {
          ip = candidate;
          break;
        }
      }
    }
    const m = /^192\.168\.(\d+)\.(\d+)$/.exec(ip);
    if (!m || Number(m[1]) !== vlan || Number(m[2]) < 1 || Number(m[2]) > 254) {
      setTopoMsg(`IP address must be in 192.168.${vlan}.1 - 192.168.${vlan}.254 for this switch (VLAN ${vlan}).`);
      return;
    }
    if (used.has(ip)) {
      setTopoMsg(`${ip} is already used by another device.`);
      return;
    }
    const name = (newName.trim() || `${newKind === "server" ? "Server" : "PC"}-${ip.split(".")[3]}`).slice(0, 12);
    setExtraDevices((prev) => [...prev, { uid: Date.now(), kind: newKind, name, ip, parent: newParent }]);
    setNewName("");
    setNewIP("");
    setTopoMsg(`Added ${name} (${ip}) to VLAN ${vlan}.`);
  };

  const deleteDevice = (uid) => {
    const gone = extraDevices.find((d) => d.uid === uid);
    setExtraDevices((prev) => prev.filter((d) => d.uid !== uid));
    setTrace(null);
    setMultiRequest(null);
    setTopoMsg(gone ? `Deleted ${gone.name} (${gone.ip}).` : "");
  };

  // a saved test sent here from the Network Tests page: show it on the diagram
  useEffect(() => {
    const r = location.state && location.state.replay;
    if (!r || replayDone.current) return;
    replayDone.current = true;

    setDevice(r.device || "PC");
    setSourceIP(r.src || "");
    setDestinationIP(r.dst || "");
    setPingResult(r.result || "Successful");
    setTrace({
      runId: Date.now(),
      src: r.src,
      dst: r.dst,
      device: r.device || "PC",
      result: r.result,
      rtt: null,
      mode: "replay",
    });
    // forget the state so a page refresh does not replay it again
    window.history.replaceState({}, document.title);
  }, [location.state]);

  const [sendMode, setSendMode] = useState("single");
  const [multiRequest, setMultiRequest] = useState(null);

  const startTrace = (result, rtt = null, mode = "manual") => {
    if (sendMode !== "single") {
      // send packets along many paths at once instead of just one
      setMultiRequest({
        id: Date.now(),
        kind: sendMode,
        dstIdx: ipToNode(destinationIP, device, false, nodes),
      });
      const box = document.getElementById("campus-diagram");
      if (box && box.scrollIntoView) {
        box.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      return;
    }
    setTrace({
      runId: Date.now(),
      src: sourceIP,
      dst: destinationIP,
      device,
      result,
      rtt,
      mode,
    });

    // make sure the diagram is visible while the packet travels
    const el = document.getElementById("campus-diagram");
    if (el && el.scrollIntoView) {
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  // =====================================================
  // Simulated ping: decides the result from the campus plan
  // (no real network needed - works for Packet Tracer addresses)
  // =====================================================
  const simulatePing = () => {
    const parse = (ip) => {
      const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec((ip || "").trim());
      if (!m) return null;
      const o = m.slice(1).map(Number);
      if (o.some((n) => n > 255)) return null;
      return o;
    };

    const src = parse(sourceIP);
    const dst = parse(destinationIP);

    // subnets of the campus plan: 1 = router, 10/20/30/40 = VLANs
    const CAMPUS = { 1: "Router network", 10: "VLAN 10 (Admin)", 20: "VLAN 20 (Faculty)", 30: "VLAN 30 (Students)", 40: "VLAN 40 (Lab)" };
    const campusNet = (o) => (o[0] === 192 && o[1] === 168 && CAMPUS[o[2]] ? o[2] : null);
    const validHost = (o) => o[3] >= 1 && o[3] <= 254;

    let result;
    let message;
    let rtt = null;

    if (!src || !dst || !validHost(src) || !validHost(dst)) {
      result = "Failed";
      message = "Invalid IP address - check the source and destination IPs.";
    } else if (src.join(".") === dst.join(".")) {
      result = "Successful";
      rtt = 1;
      message = `Reply from ${destinationIP}: pinging itself, time<1ms`;
    } else {
      const sn = campusNet(src);
      const dn = campusNet(dst);

      if (sn === null) {
        result = "Failed";
        message = `Source ${sourceIP} is not in the campus plan (192.168.10/20/30/40.x or 192.168.1.x).`;
      } else if (dn === null) {
        result = "Destination host unreachable";
        message = `Reply from ${CAMPUS[sn] ? "CAMPUS-ROUTER" : "router"}: Destination host unreachable (no route to ${destinationIP}).`;
      } else if (sn === dn) {
        result = "Successful";
        rtt = 1 + Math.floor(Math.random() * 3);
        message = `Reply from ${destinationIP}: same subnet (${CAMPUS[dn]}), switched directly, time=${rtt}ms`;
      } else {
        result = "Successful";
        rtt = 4 + Math.floor(Math.random() * 8);
        message = `Reply from ${destinationIP}: ${CAMPUS[sn]} -> ${CAMPUS[dn]} routed by CAMPUS-ROUTER, time=${rtt}ms`;
      }
    }

    setTestResult("");
    setSendingAnim(false);
    setAnimOutcome(null);
    setPingResult(result);
    setPingOutput("[Simulated] " + message);
    startTrace(result, rtt, "simulated");
  };

  const runRealPing = async () => {
    if (!destinationIP) return;

    setPinging(true);
    setPingOutput("Pinging " + destinationIP + " ...");
    // clear results of any earlier test so only the latest one is shown
    setTestResult("");
    setSendingAnim(false);
    setAnimOutcome(null);

    try {
      const response = await API.post("/tests/ping", {
        host: destinationIP,
      });

      if (response.data.success) {
        startTrace(
          response.data.pingResult,
          response.data.alive ? response.data.time : null,
          "real"
        );
        setPingResult(response.data.pingResult);
        setPingOutput(
          response.data.alive
            ? `Reply from ${destinationIP}: time=${response.data.time}ms`
            : `No reply from ${destinationIP} (${response.data.pingResult})`
        );
      }
    } catch (error) {
      let msg;
      if (error.response?.status === 401) {
        msg = "Please log in again - your session has expired.";
      } else if (error.response?.data?.message) {
        msg = error.response.data.message;
      } else if (!error.response) {
        msg =
          "Cannot reach the backend at http://localhost:5000. Make sure the server is running (open a terminal in the server folder and run: npm start).";
      } else {
        msg = "Unable to run ping.";
      }
      setPingOutput(msg);
    } finally {
      setPinging(false);
    }
  };

  const [sendingAnim, setSendingAnim] = useState(false);
  const [animOutcome, setAnimOutcome] = useState(null); // null | "success" | "fail"
  const [plannedOutcome, setPlannedOutcome] = useState("success");
  const [animTrigger, setAnimTrigger] = useState(0);
  const packetDotRef = useRef(null);

  // Kick off a new animation: reset state, then let the effect below
  // run the actual DOM movement once the panel has rendered.
  const playMessageAnimation = (outcome) => {
    setAnimOutcome(null);
    setPlannedOutcome(outcome);
    setSendingAnim(true);
    setAnimTrigger((t) => t + 1);

    setTimeout(() => {
      setAnimOutcome(outcome);
    }, 1200);
  };

  useEffect(() => {
    if (animTrigger === 0) return;

    const el = packetDotRef.current;
    if (!el) return;

    el.style.transition = "none";
    el.style.left = "8%";
    // eslint-disable-next-line no-unused-expressions
    el.offsetHeight; // force reflow so the reset above takes effect first

    const raf = requestAnimationFrame(() => {
      el.style.transition = "left 1.1s linear";
      el.style.left = plannedOutcome === "fail" ? "50%" : "92%";
    });

    return () => cancelAnimationFrame(raf);
  }, [animTrigger, plannedOutcome]);

  const runTest = async () => {

    setLoading(true);

    setTestResult(
      "Testing network connectivity..."
    );

    playMessageAnimation(pingResult === "Successful" ? "success" : "fail");
    startTrace(pingResult);

    try {

      const response = await API.post(

        "/tests",

        {
          device,
          sourceIP,
          destinationIP,
          pingResult,
          description
        }

      );

      if (response.data.success) {

        setTestResult(
          "SUCCESS: Network test completed and saved to MongoDB."
        );

        setDescription("");

      }

    } catch (error) {

      console.error(error);

      setTestResult(

        error.response?.status === 401
          ? "ERROR: Please login first."
          : error.response?.data?.message ||
            "Network test failed."

      );

    } finally {

      setLoading(false);

    }
  };


  return (

    <div
      className="container-fluid"
      style={{
        minHeight: "100vh",
        background: "#f1f5f9",
        padding: "30px"
      }}
    >

      {/* HEADER */}

      <div className="mb-4">

        <h2>
          Cisco Packet Tracer Lab
        </h2>

        <p className="text-muted">

          Configure and test the
          Secure Campus Network.

        </p>

      </div>

      <CampusDiagram onDiagnose={diagnoseFailure} nodes={nodes} trace={trace} multiRequest={multiRequest} selectedDevice={selectedDevice} onSelect={(d) => { setSelectedDevice(d); setEditingConfig(false); setConfigMessage(""); }} />

      <div className="card shadow mb-4">
        <div className="card-header bg-secondary text-white">
          <strong>🛠️ Edit Topology</strong>
          <span className="float-end small">Add or delete PCs and Servers on the diagram</span>
        </div>
        <div className="card-body">
          <div className="row g-2 align-items-end">
            <div className="col-md-2">
              <label className="form-label mb-1">Type</label>
              <select className="form-select" value={newKind} onChange={(e) => setNewKind(e.target.value)}>
                <option value="pc">💻 PC</option>
                <option value="server">🖥️ Server</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label mb-1">Connect to</label>
              <select className="form-select" value={newParent} onChange={(e) => setNewParent(Number(e.target.value))}>
                <option value={2}>Admin Switch (VLAN 10)</option>
                <option value={3}>Faculty Switch (VLAN 20)</option>
                <option value={4}>Student Switch (VLAN 30)</option>
                <option value={5}>Lab Switch (VLAN 40)</option>
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label mb-1">Name (optional)</label>
              <input className="form-control" maxLength={12} value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. PC-Lab2" />
            </div>
            <div className="col-md-3">
              <label className="form-label mb-1">IP address (optional)</label>
              <input className="form-control" value={newIP} onChange={(e) => setNewIP(e.target.value)} placeholder={`auto: 192.168.${SWITCH_VLAN[newParent]}.11 ...`} />
            </div>
            <div className="col-md-2">
              <button className="btn btn-success w-100" onClick={addDevice}>➕ Add device</button>
            </div>
          </div>

          {topoMsg && <div className="alert alert-info py-2 mt-3 mb-0">{topoMsg}</div>}

          <hr />
          <h6 className="mb-2">Devices you added</h6>
          {extraDevices.length === 0 && (
            <p className="text-muted mb-0">None yet. The original campus devices are fixed; devices you add can be deleted here.</p>
          )}
          {extraDevices.map((d) => (
            <div key={d.uid} className="d-flex flex-wrap align-items-center gap-2 border rounded p-2 mb-2">
              <span>{d.kind === "server" ? "🖥️" : "💻"}</span>
              <strong>{d.name}</strong>
              <span className="text-muted">{d.ip} · VLAN {SWITCH_VLAN[d.parent]}</span>
              <span className="ms-auto d-flex gap-2">
                <button className="btn btn-sm btn-outline-primary" onClick={() => setSourceIP(d.ip)}>Use as source</button>
                <button className="btn btn-sm btn-outline-primary" onClick={() => setDestinationIP(d.ip)}>Use as destination</button>
                <button className="btn btn-sm btn-outline-danger" onClick={() => deleteDevice(d.uid)}>🗑 Delete</button>
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="row g-4">


        {/* DEVICE LIST */}

        <div className="col-md-3">

          <div className="card shadow">

            <div className="card-header bg-dark text-white">

              <strong>
                Network Devices
              </strong>

            </div>

            <div className="list-group list-group-flush">

              {Object.keys(configurations).map(
                (item) => (

                  <button
                    key={item}

                    className={
                      "list-group-item list-group-item-action " +
                      (
                        selectedDevice === item
                          ? "active"
                          : ""
                      )
                    }

                    onClick={() => {
                      setSelectedDevice(item);
                      setEditingConfig(false);
                      setConfigMessage("");
                    }}
                  >

                    {item}

                  </button>

                )
              )}

            </div>

          </div>

        </div>


        {/* CONFIGURATION */}

        <div className="col-md-6">

          <div className="card shadow">

            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">

              <strong>

                {selectedDevice}
                {" "}
                Configuration

              </strong>

              {isAdmin && !editingConfig && (
                <button
                  type="button"
                  className="btn btn-sm btn-light"
                  onClick={startEditing}
                >
                  ✏️ Edit
                </button>
              )}

            </div>

            {isAdmin && configMeta[selectedDevice]?.updatedByName && (
              <div className="px-3 pt-2">
                <span className="badge bg-secondary-subtle text-secondary-emphasis border">
                  🛡️ Admin only — last edited by{" "}
                  <strong>{configMeta[selectedDevice].updatedByName}</strong> on{" "}
                  {new Date(configMeta[selectedDevice].updatedAt).toLocaleString()}
                </span>
              </div>
            )}

            <div className="card-body">

              {configMessage && (
                <div className={`alert ${configMessage.startsWith("✅") ? "alert-success" : "alert-danger"} py-2`}>
                  {configMessage}
                </div>
              )}

              {configsLoading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status"></div>
                </div>
              ) : editingConfig ? (
                <>
                  <textarea
                    className="form-control mb-3"
                    style={{
                      background: "#0f172a",
                      color: "#22c55e",
                      fontFamily: "monospace",
                      minHeight: "400px",
                    }}
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                  />
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-success"
                      onClick={saveConfig}
                      disabled={savingConfig}
                    >
                      {savingConfig ? "Saving..." : "Save Configuration"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={cancelEditing}
                      disabled={savingConfig}
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <pre
                  style={{
                    background: "#0f172a",
                    color: "#22c55e",
                    padding: "20px",
                    borderRadius: "10px",
                    minHeight: "450px",
                    whiteSpace: "pre-wrap"
                  }}
                >

                  {configurations[selectedDevice]}

                </pre>
              )}

              <div className="alert alert-info">

                Open Cisco Packet Tracer and
                enter these commands in the
                appropriate device CLI.

              </div>

            </div>

          </div>

        </div>


        {/* TEST PANEL */}

        <div className="col-md-3">

          <div className="card shadow">

            <div className="card-header bg-success text-white">

              <strong>
                Connectivity Test
              </strong>

            </div>

            <div className="card-body">


              {/* DEVICE */}

              <label className="form-label">

                Device

              </label>

              <select
                className="form-select mb-3"

                value={device}

                onChange={(e) =>
                  setDevice(e.target.value)
                }
              >

                <option>PC</option>
                <option>Switch</option>
                <option>Router</option>
                <option>Server</option>

              </select>


              {/* SOURCE IP */}

              <label className="form-label">

                Source IP

              </label>

              <input
                className="form-control mb-3"

                value={sourceIP}

                onChange={(e) =>
                  setSourceIP(e.target.value)
                }
              />


              {/* DESTINATION IP */}

              <label className="form-label">

                Destination IP

              </label>

              <input
                className="form-control mb-2"

                value={destinationIP}

                onChange={(e) =>
                  setDestinationIP(e.target.value)
                }
              />

              <button
                type="button"
                className="btn btn-outline-primary btn-sm mb-2"
                onClick={runRealPing}
                disabled={pinging}
              >
                {pinging ? "Pinging..." : "🔴 Run Real Ping"}
              </button>

              <button
                className="btn btn-outline-primary w-100 mb-2"
                onClick={simulatePing}
              >
                🧪 Simulated Ping (uses the campus VLAN plan)
              </button>

              {pingOutput && (
                <div className="alert alert-secondary py-2 mb-1" style={{ fontFamily: "monospace", fontSize: "13px" }}>
                  {pingOutput}
                </div>
              )}
              <p className="text-muted small mb-3">
                "Run Real Ping" sends an actual ICMP ping from the server.
                It works for real reachable hosts (e.g. 8.8.8.8, your own
                LAN devices) — simulated Packet Tracer addresses like
                192.168.x.x will time out unless that network actually
                exists on your machine. Use "Simulated Ping" for those
                addresses instead.
              </p>


              {/* RESULT */}

              <label className="form-label">

                Ping Result

              </label>

              <select
                className="form-select mb-3"

                value={pingResult}

                onChange={(e) =>
                  setPingResult(e.target.value)
                }
              >

                <option>
                  Successful
                </option>

                <option>
                  Request timed out
                </option>

                <option>
                  Destination host unreachable
                </option>

                <option>
                  Failed
                </option>

              </select>


              {/* DESCRIPTION */}

              <label className="form-label">

                Description

              </label>

              <textarea

                className="form-control mb-3"

                rows="3"

                placeholder="Enter test description"

                value={description}

                onChange={(e) =>
                  setDescription(e.target.value)
                }

              />


              <label className="form-label">Send mode</label>
              <select
                className="form-select mb-3"
                value={sendMode}
                onChange={(e) => setSendMode(e.target.value)}
              >
                <option value="single">One path (source IP → destination IP)</option>
                <option value="fanin">Every device → the destination, at the same time</option>
                <option value="all">All paths (every pair of devices)</option>
              </select>

              {/* BUTTON */}

              <button

                className="btn btn-success w-100"

                onClick={runTest}

                disabled={loading}

              >

                {loading
                  ? "Saving Test..."
                  : "Run & Save Test"}

              </button>


              {/* MESSAGE-PASSING ANIMATION — shows the test packet
                  actually travelling from source to destination */}

              {sendingAnim && (
                <div
                  className="mt-3 p-3"
                  style={{ background: "#0b1120", borderRadius: "12px" }}
                >
                  <div className="d-flex justify-content-between text-white small mb-2">
                    <span>💻 {sourceIP || "Source"}</span>
                    <span>🖥️ {destinationIP || "Destination"}</span>
                  </div>

                  <div style={{ position: "relative", height: "6px", background: "#1e293b", borderRadius: "3px" }}>
                    <div
                      style={{
                        position: "absolute",
                        top: 0, left: "8%", right: "8%", height: "6px",
                        background:
                          animOutcome === "success" ? "#3ddc84"
                          : animOutcome === "fail" ? "#ff5c5c"
                          : "#4da6ff",
                        borderRadius: "3px",
                        transition: "background 0.3s ease",
                      }}
                    />
                    <div
                      ref={packetDotRef}
                      style={{
                        position: "absolute",
                        top: "-7px",
                        left: "8%",
                        width: "20px",
                        height: "20px",
                        marginLeft: "-10px",
                        borderRadius: "50%",
                        background: "#ffd166",
                        boxShadow: "0 0 12px 4px rgba(255,209,102,0.8)",
                      }}
                    />
                  </div>

                  <div
                    className="text-center small mt-3"
                    style={{
                      color:
                        animOutcome === "success" ? "#3ddc84"
                        : animOutcome === "fail" ? "#ff5c5c"
                        : "#cbd5e1",
                      fontWeight: 600,
                    }}
                  >
                    {animOutcome === null && "📤 Sending test packet..."}
                    {animOutcome === "success" && "✅ Packet delivered — destination replied successfully"}
                    {animOutcome === "fail" && `❌ Packet lost — ${pingResult.toLowerCase()}`}
                  </div>
                </div>
              )}


              {/* RESULT */}

              {testResult && (

                <div
                  className={
                    "alert mt-3 " +

                    (
                      testResult.startsWith(
                        "SUCCESS"
                      )
                        ? "alert-success"
                        : "alert-warning"
                    )
                  }
                >

                  {testResult}

                </div>

              )}

            </div>

          </div>


          {/* VLAN INFORMATION */}

          <div className="card shadow mt-4">

            <div className="card-header bg-warning">

              <strong>
                VLAN Configuration
              </strong>

            </div>

            <div className="card-body">

              <p>
                <strong>VLAN 10:</strong>
                {" "}Administration
              </p>

              <p>
                <strong>VLAN 20:</strong>
                {" "}Faculty
              </p>

              <p>
                <strong>VLAN 30:</strong>
                {" "}Students
              </p>

              <p>
                <strong>VLAN 40:</strong>
                {" "}Laboratory
              </p>

            </div>

          </div>

        </div>

      </div>


      {/* PROCEDURE */}

      <div className="card shadow mt-4">

        <div className="card-body">

          <h4>
            Packet Tracer Procedure
          </h4>

          <ol>

            <li>
              Open Cisco Packet Tracer.
            </li>

            <li>
              Create the campus topology.
            </li>

            <li>
              Configure VLAN 10, 20, 30 and 40.
            </li>

            <li>
              Configure IP addresses.
            </li>

            <li>
              Configure trunk and access ports.
            </li>

            <li>
              Test connectivity using ping.
            </li>

            <li>
              Record the test result in this
              application.
            </li>

            <li>
              View saved results from the
              Network Tests page.
            </li>

          </ol>

        </div>

      </div>

    </div>

  );

}

// =====================================================
// CAMPUS NETWORK DIAGRAM
// =====================================================
// A static visual layout of the whole campus topology — Router at the
// root, a Core Switch beneath it, then the four department switches
// (matching VLAN 10/20/30/40), each with their end device. Clicking any
// device here selects it in the device list below, and whichever
// device is currently selected is highlighted with a glow.

const DIAGRAM_NODES = [
  { id: "Router", label: "Router", sub: "CAMPUS-ROUTER", icon: "🌐", color: "#ff5c5c", x: 400, y: 50 },
  { id: "Core Switch", label: "Core Switch", sub: "Trunk", icon: "🔀", color: "#4da6ff", x: 400, y: 150 },
  { id: "Admin Switch", label: "Admin Switch", sub: "VLAN 10", icon: "🔀", color: "#3ddc84", x: 120, y: 260 },
  { id: "Faculty Switch", label: "Faculty Switch", sub: "VLAN 20", icon: "🔀", color: "#3ddc84", x: 300, y: 260 },
  { id: "Student Switch", label: "Student Switch", sub: "VLAN 30", icon: "🔀", color: "#3ddc84", x: 500, y: 260 },
  { id: "Lab Switch", label: "Lab Switch", sub: "VLAN 40", icon: "🔀", color: "#3ddc84", x: 680, y: 260 },
  { id: "PC", label: "PC", sub: "Admin", icon: "💻", color: "#ffd166", x: 120, y: 360, group: "pc" },
  { id: "PC", label: "PC", sub: "Faculty", icon: "💻", color: "#ffd166", x: 300, y: 360, group: "pc" },
  { id: "PC", label: "PC", sub: "Student", icon: "💻", color: "#ffd166", x: 500, y: 360, group: "pc" },
  { id: "Server", label: "Server", sub: "VLAN 40", icon: "🖥️", color: "#8c6dfb", x: 680, y: 360 },
  { id: "Internet", label: "Internet", sub: "External hosts", icon: "☁️", color: "#64748b", x: 680, y: 50, isStatic: true },
];

const DIAGRAM_LINKS = [
  ["Router", "Core Switch", 400, 70, 400, 130],
  ["Core Switch", "Admin Switch", 400, 170, 120, 240],
  ["Core Switch", "Faculty Switch", 400, 170, 300, 240],
  ["Core Switch", "Student Switch", 400, 170, 500, 240],
  ["Core Switch", "Lab Switch", 400, 170, 680, 240],
  ["Admin Switch", "PC-1", 120, 280, 120, 340],
  ["Faculty Switch", "PC-2", 300, 280, 300, 340],
  ["Student Switch", "PC-3", 500, 280, 500, 340],
  ["Lab Switch", "Server", 680, 280, 680, 340],
  ["Router", "Internet", 420, 50, 660, 50],
];

const BASE_COUNT = DIAGRAM_NODES.length;

// access switch index -> its VLAN (devices added to a switch use that VLAN's subnet)
const SWITCH_VLAN = { 2: 10, 3: 20, 4: 30, 5: 40 };
const BASE_IPS = ["192.168.1.1", "192.168.10.10", "192.168.20.10", "192.168.30.10", "192.168.40.10"];
const MAX_EXTRA_PER_SWITCH = 6;
// where added devices sit, relative to the switch they hang from
const EXTRA_SLOTS = [[60, 0], [-60, 0], [60, 80], [-60, 80], [60, 160], [-60, 160]];

// base devices + the PCs/Servers the user added
function buildNodes(extras) {
  const used = {};
  const added = extras.map((d) => {
    const parent = DIAGRAM_NODES[d.parent];
    const k = used[d.parent] || 0;
    used[d.parent] = k + 1;
    const [dx, dy] = EXTRA_SLOTS[k % EXTRA_SLOTS.length];
    const isServer = d.kind === "server";
    return {
      id: isServer ? "Server" : "PC",
      label: d.name,
      sub: d.ip,
      icon: isServer ? "🖥️" : "💻",
      color: isServer ? "#8c6dfb" : "#ffd166",
      x: parent.x + dx,
      y: parent.y + 100 + dy,
      group: "pc",
      parent: d.parent,
      ip: d.ip,
      uid: d.uid,
      extra: true,
    };
  });
  return [...DIAGRAM_NODES, ...added];
}

// Tree used to work out which devices a packet crosses.
// indexes match DIAGRAM_NODES: 0 Router, 1 Core, 2-5 access switches,
// 6-8 PCs, 9 Server, 10 Internet
const NODE_PARENT = { 0: null, 1: 0, 2: 1, 3: 1, 4: 1, 5: 1, 6: 2, 7: 3, 8: 4, 9: 5, 10: 0 };

function parentOf(i, nodes) {
  if (i < BASE_COUNT) return NODE_PARENT[i];
  return nodes[i] ? nodes[i].parent : null;
}

function ancestors(i, nodes) {
  const list = [];
  while (i !== null && i !== undefined) {
    list.push(i);
    i = parentOf(i, nodes);
  }
  return list;
}

// Map an IP (or the chosen device type) to a node on the diagram
function ipToNode(ip, deviceType, isSource, nodes = DIAGRAM_NODES) {
  // a device the user added has its own exact IP
  const exact = nodes.findIndex((n, k) => k >= BASE_COUNT && n.ip === (ip || "").trim());
  if (exact !== -1) return exact;
  const m = /^192\.168\.(\d+)\.(\d+)$/.exec((ip || "").trim());
  if (m) {
    const bySubnet = { 1: 0, 10: 6, 20: 7, 30: 8, 40: 9 };
    if (bySubnet[Number(m[1])] !== undefined) return bySubnet[Number(m[1])];
  }
  if (isSource) {
    const byDevice = { Router: 0, Switch: 1, PC: 6, Server: 9 };
    return byDevice[deviceType] !== undefined ? byDevice[deviceType] : 6;
  }
  return 10; // unknown / public address -> out through the router
}

function buildPath(src, dst, nodes = DIAGRAM_NODES) {
  if (src === dst) {
    // only one host per VLAN is drawn, so a same-subnet ping goes as far as its switch
    const par = parentOf(src, nodes);
    return par !== null && par !== undefined ? [src, par] : [src];
  }
  const a = ancestors(src, nodes);
  const b = ancestors(dst, nodes);
  const lca = a.find((x) => b.includes(x));
  const up = a.slice(0, a.indexOf(lca) + 1);
  const down = b.slice(0, b.indexOf(lca)).reverse();
  // Different VLANs meet at the core switch, but must be routed by the router
  if (lca === 1 && up.length > 1 && down.length > 0) {
    return [...up, 0, 1, ...down];
  }
  return [...up, ...down];
}

function nodeName(i, nodes = DIAGRAM_NODES) {
  const n = nodes[i];
  return n.group === "pc" ? `${n.label} (${n.sub})` : n.label;
}

function computeTrace(trace, nodes = DIAGRAM_NODES) {
  const srcIdx = trace.srcIdx !== undefined ? trace.srcIdx : ipToNode(trace.src, trace.device, true, nodes);
  const dstIdx = trace.dstIdx !== undefined ? trace.dstIdx : ipToNode(trace.dst, trace.device, false, nodes);
  const path = buildPath(srcIdx, dstIdx, nodes);
  const pts = path.map((i) => [nodes[i].x, nodes[i].y]);
  const cum = [0];
  for (let k = 1; k < pts.length; k++) {
    cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  }
  const total = cum[cum.length - 1];
  const ok = trace.result === "Successful";

  let stopDist = total;
  let stopNode = path[path.length - 1];
  if (!ok) {
    let stopIdx;
    if (trace.result === "Destination host unreachable") {
      // the router (default gateway) reports "unreachable"
      const r = path.indexOf(0);
      stopIdx = r > 0 ? r : Math.floor((path.length - 1) / 2);
    } else if (trace.result === "Request timed out") {
      // lost on the last hop before the destination
      stopIdx = path.length - 2;
    } else {
      stopIdx = Math.floor((path.length - 1) / 2);
    }
    if (stopIdx < 1 || path.length < 3) {
      stopDist = total * 0.55;
      stopNode = path[Math.min(1, path.length - 1)];
    } else {
      stopDist = cum[stopIdx];
      stopNode = path[stopIdx];
    }
  }
  return { path, pts, cum, total, ok, stopDist, stopNode };
}

// points of the polyline from the start up to a given distance
function partialPath(info, dist) {
  const out = [info.pts[0]];
  for (let k = 1; k < info.pts.length; k++) {
    if (info.cum[k] <= dist) {
      out.push(info.pts[k]);
    } else {
      const t = (dist - info.cum[k - 1]) / (info.cum[k] - info.cum[k - 1]);
      const [x1, y1] = info.pts[k - 1];
      const [x2, y2] = info.pts[k];
      out.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]);
      break;
    }
  }
  return out;
}

const ALL_COLORS = ["#ffd166", "#4da6ff", "#3ddc84", "#ff8fab", "#c792ea", "#ffa94d", "#63e6be", "#74c0fc", "#f783ac", "#d0bfff"];

function CampusDiagram({ selectedDevice, onSelect, trace, multiRequest, onDiagnose, nodes = DIAGRAM_NODES }) {
  const singleInfo = useMemo(() => (trace ? computeTrace(trace, nodes) : null), [trace, nodes]);
  const [singleAnim, setSingleAnim] = useState(null);
  const [allRun, setAllRun] = useState(0);
  const [allAnim, setAllAnim] = useState(null);

  // which paths the multi-path view draws
  const [multiSpec, setMultiSpec] = useState({ kind: "all", dstIdx: null });

  const allInfos = useMemo(() => {
    // Admin PC, Faculty PC, Student PC, Server, added devices, Internet
    const ends = [6, 7, 8, 9, ...nodes.map((n, k) => k).filter((k) => k >= BASE_COUNT), 10];
    const pairs = [];
    if (multiSpec.kind === "fanin") {
      // every campus device sends to the chosen destination
      ends
        .filter((e) => e !== 10 && e !== multiSpec.dstIdx)
        .forEach((e) => pairs.push([e, multiSpec.dstIdx]));
    } else {
      for (let x = 0; x < ends.length; x++) {
        for (let y = x + 1; y < ends.length; y++) pairs.push([ends[x], ends[y]]);
      }
    }
    return pairs
      .filter(([a, b]) => nodes[a] && nodes[b])
      .map(([a, b]) => ({
        a,
        b,
        info: computeTrace({ result: "Successful", srcIdx: a, dstIdx: b }, nodes),
      }));
  }, [multiSpec, nodes]);

  // devices were added or deleted: drop any multi-path view built on the old list
  useEffect(() => {
    setAllRun(0);
  }, [nodes]);

  // a new single test replaces the "all paths" view
  useEffect(() => {
    if (trace) setAllRun(0);
  }, [trace]);

  // multi-path view requested from the test form
  useEffect(() => {
    if (multiRequest && multiRequest.id) {
      setMultiSpec({ kind: multiRequest.kind, dstIdx: multiRequest.dstIdx });
      setAllRun((r) => r + 1);
    }
  }, [multiRequest]);

  // single path animation
  useEffect(() => {
    if (!singleInfo) {
      setSingleAnim(null);
      return undefined;
    }
    const info = singleInfo;
    const travel = info.ok ? info.total * 2 : info.stopDist; // request + reply, or just until dropped
    const duration = Math.min(5000, Math.max(1500, travel * 1.6));
    let raf;
    let start;

    const step = (now) => {
      if (start === undefined) start = now;
      const p = Math.min((now - start) / duration, 1);
      const travelled = p * travel;

      let dist = travelled;
      let phase = "request";
      if (info.ok && travelled > info.total) {
        dist = 2 * info.total - travelled;
        phase = "reply";
      }
      const lit = partialPath(info, Math.min(travelled, info.total));
      const head = partialPath(info, dist).slice(-1)[0];

      setSingleAnim({ lit, head, phase, done: p >= 1 });
      if (p < 1) raf = requestAnimationFrame(step);
    };

    setSingleAnim(null);
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [singleInfo]);

  // all paths at once
  useEffect(() => {
    if (!allRun) {
      setAllAnim(null);
      return undefined;
    }
    const duration = 5000;
    let raf;
    let start;

    const step = (now) => {
      if (start === undefined) start = now;
      const p = Math.min((now - start) / duration, 1);
      const frames = allInfos.map(({ info }) => {
        const travelled = p * info.total * 2;
        let dist = travelled;
        let phase = "request";
        if (travelled > info.total) {
          dist = 2 * info.total - travelled;
          phase = "reply";
        }
        return {
          lit: partialPath(info, Math.min(travelled, info.total)),
          head: partialPath(info, dist).slice(-1)[0],
          phase,
        };
      });
      setAllAnim({ frames, done: p >= 1 });
      if (p < 1) raf = requestAnimationFrame(step);
    };

    setAllAnim(null);
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [allRun, allInfos]);

  // while "all paths" is showing, hide the single-path layers
  const info = allRun ? null : singleInfo;
  const anim = allRun ? null : singleAnim;

  const diagramHeight = Math.max(400, ...nodes.map((n) => n.y + 60));

  const litColor = !anim
    ? "#ffd166"
    : info.ok
    ? anim.phase === "reply" || anim.done ? "#3ddc84" : "#ffd166"
    : anim.done ? "#ff5c5c" : "#ffd166";

  const headColor = info && !info.ok && anim && anim.done
    ? "#ff5c5c"
    : anim && anim.phase === "reply" ? "#3ddc84" : "#ffd166";

  const pathText = info ? info.path.map((i) => nodeName(i, nodes)).join("  →  ") : "";
  const finished = anim && anim.done;

  return (
    <div className="card shadow mb-4" id="campus-diagram">
      <div className="card-header bg-dark text-white">
        <strong>🗺️ Campus Network Diagram</strong>
        <button
          className="btn btn-sm btn-warning float-end ms-3"
          onClick={() => {
            setMultiSpec({ kind: "all", dstIdx: null });
            setAllRun((r) => r + 1);
          }}
          disabled={!!allAnim && !allAnim.done}
        >
          ▶ Test all paths
        </button>
        <span className="float-end small" style={{ color: "#b6c2d4" }}>Click any device to view its configuration</span>
      </div>
      <div className="card-body p-0">
        <svg viewBox={`0 0 800 ${diagramHeight}`} style={{ width: "100%", height: `${Math.round(diagramHeight * 0.95)}px`, background: "linear-gradient(180deg, #0b1120 0%, #16213e 100%)" }}>
          {DIAGRAM_LINKS.map(([, , x1, y1, x2, y2], i) => (
            <line
              key={i}
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke="#4da6ff"
              strokeWidth="2.5"
              opacity="0.7"
              strokeDasharray={i === DIAGRAM_LINKS.length - 1 ? "6 5" : undefined}
            />
          ))}

          {/* path the packet has travelled so far */}
          {anim && anim.lit.length > 1 && (
            <polyline
              points={anim.lit.map((pt) => pt.join(",")).join(" ")}
              fill="none"
              stroke={litColor}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.9"
            />
          )}

          {nodes.slice(BASE_COUNT).map((n, k) => {
            const par = nodes[n.parent];
            return (
              <line
                key={"x" + k}
                x1={par.x} y1={par.y} x2={n.x} y2={n.y}
                stroke="#4da6ff"
                strokeWidth="2.5"
                opacity="0.7"
              />
            );
          })}

          {allAnim && allInfos.map((item, k) => (
            allAnim.frames[k].lit.length > 1 && (
              <polyline
                key={"p" + k}
                points={allAnim.frames[k].lit.map((pt) => pt.join(",")).join(" ")}
                fill="none"
                stroke={ALL_COLORS[k % ALL_COLORS.length]}
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.7"
              />
            )
          ))}

          {nodes.map((n, i) => {
            const isSelected = selectedDevice === n.id && !n.isStatic;
            const onPath = info && info.path.includes(i);
            const dropped = info && !info.ok && finished && info.stopNode === i;
            return (
              <g
                key={i}
                onClick={n.isStatic ? undefined : () => onSelect(n.id)}
                style={{ cursor: n.isStatic ? "default" : "pointer" }}
              >
                {isSelected && (
                  <circle cx={n.x} cy={n.y} r="26" fill={n.color} opacity="0.35">
                    <animate attributeName="r" values="22;30;22" dur="1.8s" repeatCount="indefinite" />
                  </circle>
                )}
                {onPath && (
                  <circle
                    cx={n.x} cy={n.y} r="24"
                    fill="none"
                    stroke={dropped ? "#ff5c5c" : litColor}
                    strokeWidth="2"
                    opacity="0.8"
                  />
                )}
                <circle
                  cx={n.x} cy={n.y} r="18"
                  fill={n.color}
                  stroke={isSelected ? "#fff" : "rgba(255,255,255,0.6)"}
                  strokeWidth={isSelected ? 3 : 1.5}
                />
                <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="15">{n.icon}</text>
                <text x={n.x} y={n.y - 26} textAnchor="middle" fontSize="11" fontWeight="700" fill="#f1f5f9">{n.label}</text>
                <text x={n.x} y={n.y + 36} textAnchor="middle" fontSize="9.5" fill="#94a3b8">{n.sub}</text>
              </g>
            );
          })}

          {allAnim && allAnim.frames.map((f, k) => (
            <g key={"h" + k}>
              <circle cx={f.head[0]} cy={f.head[1]} r="10" fill={ALL_COLORS[k % ALL_COLORS.length]} opacity="0.3" />
              <circle cx={f.head[0]} cy={f.head[1]} r="5" fill={ALL_COLORS[k % ALL_COLORS.length]} stroke="#fff" strokeWidth="1.2" />
            </g>
          ))}

          {/* the moving packet */}
          {anim && anim.head && (
            <g>
              <circle cx={anim.head[0]} cy={anim.head[1]} r="13" fill={headColor} opacity="0.3" />
              <circle cx={anim.head[0]} cy={anim.head[1]} r="7" fill={headColor} stroke="#fff" strokeWidth="1.5" />
              {info && !info.ok && finished && (
                <text x={anim.head[0] + 26} y={anim.head[1] + 5} textAnchor="start" fontSize="13" fontWeight="700" fill="#ff5c5c">✖ dropped</text>
              )}
            </g>
          )}
        </svg>
      </div>

      <div className="card-footer bg-dark text-white small">
        {!info && !allAnim && (
          <span style={{ color: "#b6c2d4" }}>
            Run "Run Real Ping" or "Run &amp; Save Test" below, or press "Test all paths" — packets will travel across this diagram.
          </span>
        )}
        {allAnim && (
          <div>
            <div className="mb-2">
              <strong style={{ color: allAnim.done ? "#3ddc84" : "#cbd5e1" }}>
                {multiSpec.kind === "fanin"
                  ? (allAnim.done
                      ? `✅ ${allInfos.length}/${allInfos.length} devices reached ${nodeName(multiSpec.dstIdx, nodes)}`
                      : `📡 Every device is sending to ${nodeName(multiSpec.dstIdx, nodes)} at the same time...`)
                  : (allAnim.done
                      ? `✅ ${allInfos.length}/${allInfos.length} paths reachable`
                      : "📡 Sending packets along every path...")}
              </strong>{" "}
              <span style={{ color: "#b6c2d4" }}>(simulated — assumes VLANs and trunks are configured as in the procedure)</span>
            </div>
            <div className="d-flex flex-wrap gap-2">
              {allInfos.map(({ a, b, info: pi }, k) => (
                <span key={k} className="badge" style={{ background: ALL_COLORS[k % ALL_COLORS.length], color: "#0b1120" }}>
                  {nodeName(a, nodes)} {multiSpec.kind === "fanin" ? "→" : "↔"} {nodeName(b, nodes)} · {pi.path.length - 1} hops
                </span>
              ))}
            </div>
          </div>
        )}
        {info && (
          <div>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
              <strong>{trace.src || "?"} → {trace.dst || "?"}</strong>
              <span className={"badge " + (info.ok ? "bg-success" : "bg-danger")}>{trace.result}</span>
              {trace.mode === "real" && <span className="badge bg-secondary">Real ping</span>}
              {trace.mode === "simulated" && <span className="badge bg-info text-dark">Simulated</span>}
              {trace.mode === "replay" && <span className="badge bg-warning text-dark">▶ Replay of saved test</span>}
              {trace.rtt !== null && trace.rtt !== undefined && trace.rtt !== "unknown" && (
                <span className="badge bg-secondary">time = {trace.rtt} ms</span>
              )}
              <span style={{ color: !finished ? "#cbd5e1" : info.ok ? "#3ddc84" : "#ff5c5c", fontWeight: 600 }}>
                {!finished && (anim && anim.phase === "reply" ? "📥 Echo reply returning..." : "📤 Echo request travelling...")}
                {finished && info.ok && `✅ Echo reply received (${info.path.length - 1} hops each way)`}
                {finished && !info.ok && `❌ Packet dropped at ${nodeName(info.stopNode, nodes)}`}
              </span>
            </div>
            <div style={{ wordBreak: "break-word", color: "#b6c2d4" }}>Path: {pathText}</div>
            {finished && !info.ok && onDiagnose && (
              <button className="btn btn-sm btn-warning mt-2" onClick={() => onDiagnose(trace)}>
                🩺 Diagnose this failure
              </button>
            )}
            {finished && !info.ok && trace.mode === "real" && /^192\.168\./.test((trace.dst || "").trim()) && (
              <div className="mt-1" style={{ color: "#ffd166" }}>
                💡 Real Ping runs from your server, and {trace.dst} only exists inside Packet Tracer, so it times out.
                Use "🧪 Simulated Ping", or choose Successful and click "Run &amp; Save Test".
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default PacketTracerLab;