import React, { useEffect, useState } from "react";
import API from "../services/api";
import socket from "../services/socket";

function Devices() {
  // =====================================================
  // State
  // =====================================================

  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingDevice, setEditingDevice] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    type: "PC",
    ipAddress: "",
    location: "",
    status: "Online",
    description: "",
  });

  // =====================================================
  // Get logged-in user
  // =====================================================

  let user = null;

  try {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      user = JSON.parse(storedUser);
    }
  } catch (err) {
    console.error("Unable to read user:", err);
  }

  const isAdmin = user?.role === "admin";

  // =====================================================
  // Note: token attachment is handled automatically by the shared
  // API service's request interceptor (see services/api.js), so this
  // page no longer needs its own getToken()/getConfig() helpers.

  // =====================================================
  // Load devices
  // =====================================================

  const getDevices = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/devices");

      if (response.data.success) {
        setDevices(response.data.devices || []);
      } else {
        setError(
          response.data.message ||
            "Unable to load devices."
        );
      }
    } catch (err) {
      console.error("Get devices error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // Load devices when page opens
  // =====================================================

  useEffect(() => {
    getDevices();
  }, []);

  // =====================================================
  // Live updates: reflect changes broadcast by the backend
  // (background monitor or another admin) without refreshing
  // =====================================================

  useEffect(() => {
    const onUpdate = ({ device }) => {
      setDevices((prev) =>
        prev.map((d) => (d._id === device._id ? device : d))
      );
    };
    const onNew = ({ device }) => {
      setDevices((prev) =>
        prev.some((d) => d._id === device._id) ? prev : [device, ...prev]
      );
    };
    const onDelete = ({ deviceId }) => {
      setDevices((prev) => prev.filter((d) => d._id !== deviceId));
    };

    socket.on("device:update", onUpdate);
    socket.on("device:new", onNew);
    socket.on("device:delete", onDelete);

    return () => {
      socket.off("device:update", onUpdate);
      socket.off("device:new", onNew);
      socket.off("device:delete", onDelete);
    };
  }, []);

  // =====================================================
  // Statistics
  // =====================================================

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

  // =====================================================
  // Device icon
  // =====================================================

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

  // =====================================================
  // Status class
  // =====================================================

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

  // =====================================================
  // Handle form input
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // =====================================================
  // Reset form
  // =====================================================

  const resetForm = () => {
    setFormData({
      name: "",
      type: "PC",
      ipAddress: "",
      location: "",
      status: "Online",
      description: "",
    });

    setEditingDevice(null);
    setShowForm(false);
  };

  // =====================================================
  // Add Device
  // =====================================================

  const addDevice = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setMessage("");

      const response = await API.post("/devices", formData);

      if (response.data.success) {
        setMessage("Device added successfully.");

        resetForm();

        getDevices();
      }
    } catch (err) {
      console.error("Add device error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to add device."
      );
    }
  };

  // =====================================================
  // Start editing
  // =====================================================

  const startEdit = (device) => {
    setEditingDevice(device);

    setFormData({
      name: device.name || "",
      type: device.type || "PC",
      ipAddress: device.ipAddress || "",
      location: device.location || "",
      status: device.status || "Online",
      description: device.description || "",
    });

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =====================================================
  // Update Device
  // =====================================================

  const updateDevice = async (e) => {
    e.preventDefault();

    if (!editingDevice) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await API.put(
        `/devices/${editingDevice._id}`,
        formData
      );

      if (response.data.success) {
        setMessage("Device updated successfully.");

        resetForm();

        getDevices();
      }
    } catch (err) {
      console.error("Update device error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update device."
      );
    }
  };

  // =====================================================
  // Delete Device
  // =====================================================

  const deleteDevice = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this device?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await API.delete(`/devices/${id}`);

      if (response.data.success) {
        setMessage("Device deleted successfully.");

        getDevices();
      }
    } catch (err) {
      console.error("Delete device error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to delete device."
      );
    }
  };

  // =====================================================
  // Update Device Status
  // =====================================================

  const updateStatus = async (id, status) => {
    try {
      setError("");
      setMessage("");

      const response = await API.put(
        `/devices/${id}/status`,
        { status }
      );

      if (response.data.success) {
        setMessage(
          `Device status changed to ${status}.`
        );

        getDevices();
      }
    } catch (err) {
      console.error("Status update error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update device status."
      );
    }
  };

  // =====================================================
  // Loading
  // =====================================================

  if (loading) {
    return (
      <div className="container text-center mt-5">

        <div
          className="spinner-border text-primary"
          role="status"
        ></div>

        <p className="mt-3">
          Loading network devices...
        </p>

      </div>
    );
  }

  // =====================================================
  // Render
  // =====================================================

  return (
    <div
      className="container-fluid py-4"
      style={{
        minHeight: "100vh",
        background: "#f8fafc",
      }}
    >

      {/* =================================================
          Header
      ================================================== */}

      <div className="d-flex justify-content-between align-items-center mb-4">

        <div>

          <h2 className="fw-bold">
            🖥️ Network Devices
          </h2>

          <p className="text-muted mb-0">
            Manage and monitor devices in the
            Secure Campus Network.
          </p>

          <small className="text-muted">
            Logged in as:{" "}
            <strong>
              {user?.name || "User"}
            </strong>{" "}
            ({user?.role || "student"})
          </small>

        </div>

        <button
          className="btn btn-primary"
          onClick={getDevices}
        >
          ↻ Refresh
        </button>

      </div>


      {/* =================================================
          Student / Admin Information
      ================================================== */}

      <div
        className={`alert ${
          isAdmin
            ? "alert-warning"
            : "alert-info"
        }`}
      >

        {isAdmin ? (
          <>
            <strong>Administrator Mode</strong>
            <br />

            You can add, edit, delete and update
            network devices.
          </>
        ) : (
          <>
            <strong>Student Mode</strong>
            <br />

            You can view network devices and their
            current status.
          </>
        )}

      </div>


      {/* =================================================
          Messages
      ================================================== */}

      {error && (
        <div className="alert alert-danger">
          <strong>Error:</strong> {error}
        </div>
      )}

      {message && (
        <div className="alert alert-success">
          {message}
        </div>
      )}


      {/* =================================================
          Statistics
      ================================================== */}

      <div className="row g-4 mb-4">

        {/* Total */}

        <div className="col-md-3">

          <div className="card shadow-sm border-0 h-100">

            <div className="card-body">

              <p className="text-muted mb-1">
                Total Devices
              </p>

              <h2 className="fw-bold">
                {totalDevices}
              </h2>

            </div>

          </div>

        </div>


        {/* Online */}

        <div className="col-md-3">

          <div className="card shadow-sm border-0 h-100">

            <div className="card-body">

              <p className="text-muted mb-1">
                Online
              </p>

              <h2 className="fw-bold text-success">
                {onlineDevices}
              </h2>

            </div>

          </div>

        </div>


        {/* Offline */}

        <div className="col-md-3">

          <div className="card shadow-sm border-0 h-100">

            <div className="card-body">

              <p className="text-muted mb-1">
                Offline
              </p>

              <h2 className="fw-bold text-danger">
                {offlineDevices}
              </h2>

            </div>

          </div>

        </div>


        {/* Maintenance */}

        <div className="col-md-3">

          <div className="card shadow-sm border-0 h-100">

            <div className="card-body">

              <p className="text-muted mb-1">
                Maintenance
              </p>

              <h2 className="fw-bold text-warning">
                {maintenanceDevices}
              </h2>

            </div>

          </div>

        </div>

      </div>


      {/* =================================================
          ADMIN FORM
      ================================================== */}

      {isAdmin && showForm && (

        <div className="card shadow border-0 mb-4">

          <div className="card-header bg-dark text-white">

            <h5 className="mb-0">
              {editingDevice
                ? "Edit Network Device"
                : "Add Network Device"}
            </h5>

          </div>

          <div className="card-body">

            <form
              onSubmit={
                editingDevice
                  ? updateDevice
                  : addDevice
              }
            >

              <div className="row g-3">

                {/* Device Name */}

                <div className="col-md-6">

                  <label className="form-label">
                    Device Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Example: Main Router"
                    required
                  />

                </div>


                {/* Device Type */}

                <div className="col-md-6">

                  <label className="form-label">
                    Device Type
                  </label>

                  <select
                    name="type"
                    className="form-select"
                    value={formData.type}
                    onChange={handleChange}
                    required
                  >

                    <option value="Router">
                      Router
                    </option>

                    <option value="Switch">
                      Switch
                    </option>

                    <option value="Server">
                      Server
                    </option>

                    <option value="PC">
                      PC
                    </option>

                  </select>

                </div>


                {/* IP Address */}

                <div className="col-md-6">

                  <label className="form-label">
                    IP Address
                  </label>

                  <input
                    type="text"
                    name="ipAddress"
                    className="form-control"
                    value={formData.ipAddress}
                    onChange={handleChange}
                    placeholder="192.168.1.10"
                    required
                  />

                </div>


                {/* Location */}

                <div className="col-md-6">

                  <label className="form-label">
                    Location
                  </label>

                  <input
                    type="text"
                    name="location"
                    className="form-control"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Server Room"
                    required
                  />

                </div>


                {/* Status */}

                <div className="col-md-6">

                  <label className="form-label">
                    Status
                  </label>

                  <select
                    name="status"
                    className="form-select"
                    value={formData.status}
                    onChange={handleChange}
                  >

                    <option value="Online">
                      Online
                    </option>

                    <option value="Offline">
                      Offline
                    </option>

                    <option value="Maintenance">
                      Maintenance
                    </option>

                  </select>

                </div>


                {/* Description */}

                <div className="col-md-6">

                  <label className="form-label">
                    Description
                  </label>

                  <input
                    type="text"
                    name="description"
                    className="form-control"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Campus network device"
                  />

                </div>

              </div>


              {/* Buttons */}

              <div className="mt-4">

                <button
                  type="submit"
                  className="btn btn-success me-2"
                >
                  {editingDevice
                    ? "Update Device"
                    : "Add Device"}
                </button>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={resetForm}
                >
                  Cancel
                </button>

              </div>

            </form>

          </div>

        </div>

      )}


      {/* =================================================
          ADMIN ADD BUTTON
      ================================================== */}

      {isAdmin && !showForm && (

        <div className="mb-4">

          <button
            className="btn btn-success"
            onClick={() => {
              setEditingDevice(null);
              setShowForm(true);
            }}
          >
            + Add Network Device
          </button>

        </div>

      )}


      {/* =================================================
          DEVICE TABLE
      ================================================== */}

      <div className="card shadow-sm border-0">

        <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">

          <strong>
            Campus Network Devices
          </strong>

          <span className="badge bg-success">
            {totalDevices} Devices
          </span>

        </div>


        <div className="card-body p-0">

          {devices.length === 0 ? (

            <div className="alert alert-info m-4">
              No network devices found.
            </div>

          ) : (

            <div className="table-responsive">

              <table className="table table-hover align-middle mb-0">

                <thead className="table-light">

                  <tr>

                    <th>#</th>

                    <th>Device</th>

                    <th>Type</th>

                    <th>IP Address</th>

                    <th>Location</th>

                    <th>Status</th>

                    {isAdmin && (
                      <th>Actions</th>
                    )}

                  </tr>

                </thead>


                <tbody>

                  {devices.map(
                    (device, index) => (

                      <tr key={device._id}>

                        {/* Number */}

                        <td>
                          {index + 1}
                        </td>


                        {/* Device */}

                        <td>

                          <strong>

                            {getDeviceIcon(
                              device.type
                            )}{" "}

                            {device.name}

                          </strong>

                        </td>


                        {/* Type */}

                        <td>
                          {device.type}
                        </td>


                        {/* IP */}

                        <td>

                          <code>
                            {device.ipAddress}
                          </code>

                        </td>


                        {/* Location */}

                        <td>
                          {device.location}
                        </td>


                        {/* Status */}

                        <td>

                          <span
                            className={`badge ${getStatusClass(
                              device.status
                            )}`}
                          >
                            ● {device.status}
                          </span>

                        </td>


                        {/* Admin Actions */}

                        {isAdmin && (

                          <td>

                            <div className="d-flex flex-wrap gap-2">

                              {/* Edit */}

                              <button
                                className="btn btn-sm btn-primary"
                                onClick={() =>
                                  startEdit(device)
                                }
                              >
                                Edit
                              </button>


                              {/* Delete */}

                              <button
                                className="btn btn-sm btn-danger"
                                onClick={() =>
                                  deleteDevice(
                                    device._id
                                  )
                                }
                              >
                                Delete
                              </button>


                              {/* Status */}

                              <select
                                className="form-select form-select-sm"
                                style={{
                                  width: "150px",
                                }}
                                value={
                                  device.status
                                }
                                onChange={(e) =>
                                  updateStatus(
                                    device._id,
                                    e.target.value
                                  )
                                }
                              >

                                <option value="Online">
                                  Online
                                </option>

                                <option value="Offline">
                                  Offline
                                </option>

                                <option value="Maintenance">
                                  Maintenance
                                </option>

                              </select>

                            </div>

                          </td>

                        )}

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>


      {/* =================================================
          Information
      ================================================== */}

      <div className="card shadow-sm border-0 mt-4">

        <div className="card-body">

          <h5 className="fw-bold">
            Network Device Information
          </h5>

          <p className="text-muted mb-0">

            Device information is retrieved from
            MongoDB through the Node.js and Express
            REST API. Students have read-only access,
            while administrators can manage network
            devices.

          </p>

        </div>

      </div>

    </div>
  );
}

export default Devices;