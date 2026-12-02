import React, { useCallback, useEffect, useState } from "react";
import API from "../services/api";

function VLANs() {
  const [vlans, setVlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    vlanId: "",
    name: "",
    network: "",
    gateway: "",
    purpose: "",
  });

  // =====================================================
  // Get logged-in user (same pattern used across the app)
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
  // Fetch VLANs from the database
  // =====================================================
  const getVlans = useCallback(async () => {
    try {
      setError("");
      const response = await API.get("/vlans");

      if (response.data.success) {
        setVlans(response.data.vlans || []);
      } else {
        setError("Unable to retrieve VLAN data.");
      }
    } catch (err) {
      console.error("VLAN fetch error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to connect to the Secure Campus Network server."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getVlans();
  }, [getVlans]);

  // =====================================================
  // Add a new VLAN (admin only)
  // =====================================================
  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);

    try {
      const response = await API.post("/vlans", {
        ...formData,
        vlanId: Number(formData.vlanId),
      });

      if (response.data.success) {
        setFormData({ vlanId: "", name: "", network: "", gateway: "", purpose: "" });
        setShowForm(false);
        getVlans();
      }
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Unable to create VLAN."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container mt-5 mb-5">
      <h2 className="text-center mb-4">🔀 VLAN Management</h2>
      <p className="text-center text-muted mb-4">
        Logical network segmentation for the campus.
      </p>

      {isAdmin && (
        <div className="text-end mb-3">
          <button
            className="btn btn-primary"
            onClick={() => setShowForm((prev) => !prev)}
          >
            {showForm ? "Cancel" : "+ Add VLAN"}
          </button>
        </div>
      )}

      {isAdmin && showForm && (
        <form onSubmit={handleSubmit} className="card shadow-sm p-4 mb-4">
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label">VLAN ID</label>
              <input
                type="number"
                name="vlanId"
                className="form-control"
                value={formData.vlanId}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Name</label>
              <input
                type="text"
                name="name"
                className="form-control"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Network</label>
              <input
                type="text"
                name="network"
                className="form-control"
                placeholder="192.168.50.0/24"
                value={formData.network}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Gateway</label>
              <input
                type="text"
                name="gateway"
                className="form-control"
                placeholder="192.168.50.1"
                value={formData.gateway}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-12">
              <label className="form-label">Purpose</label>
              <input
                type="text"
                name="purpose"
                className="form-control"
                value={formData.purpose}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {formError && <div className="alert alert-danger mt-3 mb-0">{formError}</div>}

          <button type="submit" className="btn btn-success mt-3" disabled={saving}>
            {saving ? "Saving..." : "Save VLAN"}
          </button>
        </form>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-3 text-muted">Loading VLAN data...</p>
        </div>
      ) : vlans.length === 0 ? (
        <div className="alert alert-info">
          No VLANs found yet.{" "}
          {isAdmin
            ? "Use \"+ Add VLAN\" above to create the first one."
            : "Check back once an administrator has configured the campus VLANs."}
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-hover shadow">
            <thead className="table-primary">
              <tr>
                <th>VLAN ID</th>
                <th>Name</th>
                <th>Network</th>
                <th>Gateway</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              {vlans.map((vlan) => (
                <tr key={vlan._id}>
                  <td><strong>{vlan.vlanId}</strong></td>
                  <td>{vlan.name}</td>
                  <td>{vlan.network}</td>
                  <td>{vlan.gateway}</td>
                  <td>{vlan.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="alert alert-info mt-4">
        <strong>Network Concept:</strong>
        <p className="mb-0 mt-2">
          VLANs logically divide a physical network into separate
          broadcast domains. The VLAN configuration can be demonstrated
          using Cisco Packet Tracer.
        </p>
      </div>
    </div>
  );
}

export default VLANs;