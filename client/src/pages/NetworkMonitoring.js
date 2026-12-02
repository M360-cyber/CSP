import React, { useEffect, useState, useCallback, useRef } from "react";
import API from "../services/api";
import socket from "../services/socket";

function NetworkMonitoring() {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [connected, setConnected] = useState(socket.connected);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [activity, setActivity] = useState([]);

  // Used to briefly flash a row when it changes, so a change is visible
  // even if you look away and back for a second.
  const [flashedId, setFlashedId] = useState(null);
  const flashTimeout = useRef(null);

  /*
   * ============================
   * INITIAL LOAD (one-time REST fetch)
   * ============================
   * After this, all further changes arrive over the Socket.io
   * connection below - no more polling.
   */
  const getDevices = useCallback(async () => {
    try {
      setError("");
      const response = await API.get("/devices");

      if (response.data.success) {
        setDevices(response.data.devices || []);
        setLastUpdated(new Date());
      } else {
        setError("Unable to retrieve network devices.");
      }
    } catch (err) {
      console.error("Monitoring error:", err);

      if (err.response?.status === 401) {
        setError("Session expired. Please login again.");
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to connect to the Secure Campus Network server."
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getDevices();
  }, [getDevices]);

  const pushActivity = (message) => {
    setActivity((prev) => [
      { message, time: new Date() },
      ...prev,
    ].slice(0, 8));
  };

  const flashRow = (id) => {
    setFlashedId(id);
    if (flashTimeout.current) clearTimeout(flashTimeout.current);
    flashTimeout.current = setTimeout(() => setFlashedId(null), 1500);
  };

  /*
   * ============================
   * LIVE SOCKET.IO EVENTS
   * ============================
   * The backend's background monitor (server/utils/deviceMonitor.js)
   * and the admin device routes both emit these events the instant
   * something changes - no refresh, no polling interval.
   */
  useEffect(() => {
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    const onDeviceUpdate = ({ device, message }) => {
      setDevices((prev) =>
        prev.map((d) => (d._id === device._id ? device : d))
      );
      setLastUpdated(new Date());
      pushActivity(message);
      flashRow(device._id);
    };

    const onDeviceNew = ({ device, message }) => {
      setDevices((prev) => [device, ...prev]);
      setLastUpdated(new Date());
      pushActivity(message);
      flashRow(device._id);
    };

    const onDeviceDelete = ({ deviceId, message }) => {
      setDevices((prev) => prev.filter((d) => d._id !== deviceId));
      setLastUpdated(new Date());
      pushActivity(message);
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("device:update", onDeviceUpdate);
    socket.on("device:new", onDeviceNew);
    socket.on("device:delete", onDeviceDelete);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("device:update", onDeviceUpdate);
      socket.off("device:new", onDeviceNew);
      socket.off("device:delete", onDeviceDelete);
    };
  }, []);

  /*
   * ============================
   * DEVICE STATISTICS
   * ============================
   */

  const totalDevices = devices.length;

  const onlineDevices = devices.filter(
    (device) => device.status === "Online"
  ).length;

  const offlineDevices = devices.filter(
    (device) => device.status === "Offline"
  ).length;

  const maintenanceDevices = devices.filter(
    (device) => device.status === "Maintenance"
  ).length;

  const routers = devices.filter((device) => device.type === "Router").length;
  const switches = devices.filter((device) => device.type === "Switch").length;
  const servers = devices.filter((device) => device.type === "Server").length;
  const pcs = devices.filter((device) => device.type === "PC").length;

  const filteredDevices =
    filter === "All"
      ? devices
      : devices.filter((device) => device.type === filter);

  const getStatusClass = (status) => {
    switch (status) {
      case "Online":
        return "bg-success";
      case "Offline":
        return "bg-danger";
      case "Maintenance":
        return "bg-warning text-dark";
      default:
        return "bg-secondary";
    }
  };

  const getDeviceIcon = (type) => {
    switch (type) {
      case "Router":
        return "🌐";
      case "Switch":
        return "🔀";
      case "Server":
        return "🖥️";
      case "PC":
        return "💻";
      default:
        return "📡";
    }
  };

  const onlinePercentage =
    totalDevices > 0 ? Math.round((onlineDevices / totalDevices) * 100) : 0;

  return (
    <div
      className="container-fluid py-4"
      style={{ minHeight: "100vh", background: "#f8fafc" }}
    >
      {/* HEADER */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">📊 Network Monitoring</h2>
          <p className="text-muted mb-0">
            Live status of every device on the Secure Campus Network,
            pushed in real time over WebSockets.
          </p>
        </div>
      </div>

      {/* CONNECTION STATUS */}
      <div
        className={`alert shadow-sm d-flex justify-content-between align-items-center ${
          connected ? "alert-success" : "alert-danger"
        }`}
      >
        <div>
          <strong>
            {connected ? "● Live connection active" : "● Disconnected"}
          </strong>
          <div className="small mt-1">
            {connected
              ? "Updates from the server arrive instantly - no page refresh needed."
              : "Not receiving live updates. Check that the server is running."}
          </div>
        </div>
        <span className={`badge ${connected ? "bg-success" : "bg-danger"}`}>
          {connected ? "LIVE" : "OFFLINE"}
        </span>
      </div>

      {error && (
        <div className="alert alert-danger shadow-sm">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* MAIN STATISTICS */}
      <div className="row g-4 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p className="text-muted mb-1">Total Devices</p>
                  <h2 className="fw-bold mb-0">{totalDevices}</h2>
                </div>
                <div
                  className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: "60px", height: "60px", fontSize: "26px" }}
                >
                  📡
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p className="text-muted mb-1">Online</p>
                  <h2 className="fw-bold text-success mb-0">{onlineDevices}</h2>
                </div>
                <div
                  className="bg-success text-white rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: "60px", height: "60px", fontSize: "27px" }}
                >
                  ✓
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p className="text-muted mb-1">Offline</p>
                  <h2 className="fw-bold text-danger mb-0">{offlineDevices}</h2>
                </div>
                <div
                  className="bg-danger text-white rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: "60px", height: "60px", fontSize: "27px" }}
                >
                  !
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p className="text-muted mb-1">Maintenance</p>
                  <h2 className="fw-bold text-warning mb-0">{maintenanceDevices}</h2>
                </div>
                <div
                  className="bg-warning text-dark rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: "60px", height: "60px", fontSize: "25px" }}
                >
                  🔧
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* NETWORK HEALTH */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="d-flex justify-content-between">
            <div>
              <h5 className="fw-bold">Network Health</h5>
              <p className="text-muted mb-2">Current percentage of online devices</p>
            </div>
            <h4 className="fw-bold text-success">{onlinePercentage}%</h4>
          </div>
          <div className="progress" style={{ height: "15px" }}>
            <div
              className="progress-bar bg-success"
              role="progressbar"
              style={{ width: `${onlinePercentage}%` }}
            >
              {onlinePercentage}%
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* DEVICE TYPE SUMMARY + TABLE */}
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-header bg-dark text-white">
              <strong>Device Type Summary</strong>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-sm-6 col-lg-3">
                  <div className="border rounded p-3 d-flex justify-content-between">
                    <span>🌐 Routers</span>
                    <strong>{routers}</strong>
                  </div>
                </div>
                <div className="col-sm-6 col-lg-3">
                  <div className="border rounded p-3 d-flex justify-content-between">
                    <span>🔀 Switches</span>
                    <strong>{switches}</strong>
                  </div>
                </div>
                <div className="col-sm-6 col-lg-3">
                  <div className="border rounded p-3 d-flex justify-content-between">
                    <span>🖥️ Servers</span>
                    <strong>{servers}</strong>
                  </div>
                </div>
                <div className="col-sm-6 col-lg-3">
                  <div className="border rounded p-3 d-flex justify-content-between">
                    <span>💻 PCs</span>
                    <strong>{pcs}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm">
            <div className="card-header bg-dark text-white">
              <div className="d-flex flex-wrap justify-content-between align-items-center">
                <strong>Live Device Status</strong>
                <span className={`badge mt-2 mt-md-0 ${connected ? "bg-success" : "bg-danger"}`}>
                  ● {connected ? "Monitoring" : "Offline"}
                </span>
              </div>
            </div>

            <div className="card-body">
              <div className="btn-group mb-4" role="group">
                {["All", "Router", "Switch", "Server", "PC"].map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={filter === type ? "btn btn-primary" : "btn btn-outline-primary"}
                    onClick={() => setFilter(type)}
                  >
                    {type === "All" ? "All Devices" : type}
                  </button>
                ))}
              </div>

              {loading && devices.length === 0 ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status"></div>
                  <p className="mt-3 text-muted">Loading network devices...</p>
                </div>
              ) : filteredDevices.length === 0 ? (
                <div className="alert alert-info">No devices found for the selected filter.</div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>#</th>
                        <th>Device</th>
                        <th>Type</th>
                        <th>IP Address</th>
                        <th>Location</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDevices.map((device, index) => (
                        <tr
                          key={device._id}
                          style={{
                            transition: "background-color 0.6s ease",
                            backgroundColor:
                              flashedId === device._id ? "#fff3cd" : "transparent",
                          }}
                        >
                          <td>{index + 1}</td>
                          <td>
                            <strong>
                              {getDeviceIcon(device.type)} {device.name}
                            </strong>
                          </td>
                          <td>{device.type}</td>
                          <td>
                            <code>{device.ipAddress}</code>
                          </td>
                          <td>{device.location}</td>
                          <td>
                            <span className={`badge ${getStatusClass(device.status)}`}>
                              ● {device.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* LIVE ACTIVITY FEED */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
              <strong>Live Activity Feed</strong>
              <span className={`badge ${connected ? "bg-success" : "bg-danger"}`}>
                {connected ? "LIVE" : "OFFLINE"}
              </span>
            </div>
            <div className="card-body" style={{ maxHeight: "480px", overflowY: "auto" }}>
              {activity.length === 0 ? (
                <p className="text-muted small mb-0">
                  Waiting for events... changes from the background monitor
                  or an admin action will appear here instantly.
                </p>
              ) : (
                <ul className="list-unstyled mb-0">
                  {activity.map((item, i) => (
                    <li key={i} className="mb-3 pb-3 border-bottom">
                      <div className="small">{item.message}</div>
                      <div className="text-muted" style={{ fontSize: "11px" }}>
                        {item.time.toLocaleTimeString()}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* LAST UPDATED */}
      <div className="card border-0 shadow-sm mt-4">
        <div className="card-body">
          <div className="row align-items-center">
            <div className="col-md-8">
              <h5 className="fw-bold">🔍 Monitoring Information</h5>
              <p className="text-muted mb-2">
                A background job on the server checks devices every 15 seconds
                and pushes any status change to this page over a live
                WebSocket connection - not by refreshing or polling.
              </p>
              <p className="text-muted mb-0">
                Admin actions (add, edit, delete, manual status change) also
                broadcast instantly to every connected user.
              </p>
            </div>
            <div className="col-md-4 text-md-end mt-3 mt-md-0">
              {lastUpdated && (
                <small className="text-muted">
                  Last event: <br />
                  <strong>{lastUpdated.toLocaleTimeString()}</strong>
                </small>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="text-center text-muted mt-4">
        <small>Secure Campus Network | Computer Networks CSP</small>
      </div>
    </div>
  );
}

export default NetworkMonitoring;