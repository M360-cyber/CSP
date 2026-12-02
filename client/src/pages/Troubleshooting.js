import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";

function Troubleshooting() {
  // details sent from the Packet Tracer page ("Diagnose this failure")
  const incoming = (useLocation().state) || {};

  const [problem, setProblem] = useState(incoming.problem || "");
  const [device, setDevice] = useState(incoming.device || "PC");
  const [ipAddress, setIpAddress] = useState(incoming.ipAddress || "");
  const [subnetMask, setSubnetMask] = useState(incoming.subnetMask || "");
  const [gateway, setGateway] = useState(incoming.gateway || "");
  const [vlan, setVlan] = useState(incoming.vlan || "");
  const [pingResult, setPingResult] = useState(incoming.pingResult || "");

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyzeProblem = async (e) => {
    e.preventDefault();

    if (!problem.trim()) {
      setError("Please describe the network problem.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please login again.");
        setLoading(false);
        return;
      }

      const response = await axios.post(
        "http://localhost:5000/api/troubleshooting/analyze",
        {
          problem,
          device,
          ipAddress,
          subnetMask,
          gateway,
          vlan,
          pingResult,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setResult(response.data.analysis);
      } else {
        setError("Unable to analyze the problem.");
      }
    } catch (err) {
      console.error("Troubleshooting error:", err);

      if (err.response?.status === 401) {
        setError("Your login session has expired. Please login again.");
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to connect to the troubleshooting server."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setProblem("");
    setDevice("PC");
    setIpAddress("");
    setSubnetMask("");
    setGateway("");
    setVlan("");
    setPingResult("");
    setResult(null);
    setError("");
  };

  // when opened from the Packet Tracer page, run the analysis straight away
  const analyzeRef = useRef(null);
  analyzeRef.current = analyzeProblem;
  const runOnOpen = useRef(!!incoming.autoAnalyze);

  useEffect(() => {
    if (runOnOpen.current) {
      runOnOpen.current = false;
      analyzeRef.current({ preventDefault() {} });
    }
  }, []);

  return (
    <div className="container mt-5 mb-5">

      {/* ==============================
          HEADER
      ============================== */}

      <div className="card shadow-lg bg-dark text-white p-4 mb-4">

        <h2 className="mb-2">
          AI Network Troubleshooter
        </h2>

        <p className="mb-0">
          Analyze common campus network problems and
          receive guided troubleshooting recommendations.
        </p>

      </div>


      {/* ==============================
          INPUT FORM
      ============================== */}

      <div className="card shadow p-4">

        <h4 className="mb-4">
          Network Problem Analysis
        </h4>

        <form onSubmit={analyzeProblem}>

          {/* Problem Description */}

          <div className="mb-4">

            <label className="form-label fw-bold">
              Describe the Network Problem
            </label>

            <textarea
              className="form-control"
              rows="4"
              placeholder="Example: PC cannot ping the server"
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
            />

          </div>


          <div className="row">

            {/* Device */}

            <div className="col-md-6 mb-3">

              <label className="form-label fw-bold">
                Device Type
              </label>

              <select
                className="form-select"
                value={device}
                onChange={(e) => setDevice(e.target.value)}
              >

                <option value="PC">
                  PC
                </option>

                <option value="Switch">
                  Switch
                </option>

                <option value="Router">
                  Router
                </option>

                <option value="Server">
                  Server
                </option>

              </select>

            </div>


            {/* VLAN */}

            <div className="col-md-6 mb-3">

              <label className="form-label fw-bold">
                VLAN
              </label>

              <input
                type="text"
                className="form-control"
                placeholder="Example: VLAN 10"
                value={vlan}
                onChange={(e) => setVlan(e.target.value)}
              />

            </div>


            {/* IP Address */}

            <div className="col-md-6 mb-3">

              <label className="form-label fw-bold">
                IP Address
              </label>

              <input
                type="text"
                className="form-control"
                placeholder="192.168.10.10"
                value={ipAddress}
                onChange={(e) => setIpAddress(e.target.value)}
              />

            </div>


            {/* Subnet Mask */}

            <div className="col-md-6 mb-3">

              <label className="form-label fw-bold">
                Subnet Mask
              </label>

              <input
                type="text"
                className="form-control"
                placeholder="255.255.255.0"
                value={subnetMask}
                onChange={(e) => setSubnetMask(e.target.value)}
              />

            </div>


            {/* Gateway */}

            <div className="col-md-6 mb-3">

              <label className="form-label fw-bold">
                Default Gateway
              </label>

              <input
                type="text"
                className="form-control"
                placeholder="192.168.10.1"
                value={gateway}
                onChange={(e) => setGateway(e.target.value)}
              />

            </div>


            {/* Ping Result */}

            <div className="col-md-6 mb-3">

              <label className="form-label fw-bold">
                Ping Result
              </label>

              <select
                className="form-select"
                value={pingResult}
                onChange={(e) => setPingResult(e.target.value)}
              >

                <option value="">
                  Select ping result
                </option>

                <option value="Successful">
                  Successful
                </option>

                <option value="Request timed out">
                  Request timed out
                </option>

                <option value="Destination host unreachable">
                  Destination host unreachable
                </option>

              </select>

            </div>

          </div>


          {/* Buttons */}

          <div className="d-flex gap-2 mt-3">

            <button
              type="submit"
              className="btn btn-warning btn-lg flex-grow-1"
              disabled={loading}
            >

              {loading
                ? "Analyzing Network..."
                : "Analyze Network Problem"}

            </button>


            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={clearForm}
            >
              Clear
            </button>

          </div>

        </form>

      </div>


      {/* ==============================
          ERROR
      ============================== */}

      {error && (

        <div className="alert alert-danger mt-4">

          <strong>Error:</strong> {error}

        </div>

      )}


      {/* ==============================
          RESULT
      ============================== */}

      {result && (

        <div className="mt-4">

          {/* Analysis */}

          <div className="card shadow mb-4">

            <div className="card-header bg-primary text-white">

              <h4 className="mb-0">
                Network Analysis
              </h4>

            </div>

            <div className="card-body">

              <div className="row">

                <div className="col-md-6">

                  <p>
                    <strong>Device:</strong>{" "}
                    {result.device}
                  </p>

                </div>

                <div className="col-md-6">

                  <p>
                    <strong>Severity:</strong>{" "}

                    <span
                      className={
                        result.severity === "High"
                          ? "badge bg-danger"
                          : result.severity === "Medium"
                          ? "badge bg-warning text-dark"
                          : "badge bg-success"
                      }
                    >
                      {result.severity}
                    </span>

                  </p>

                </div>

              </div>

              <hr />

              <h5>
                Diagnosis
              </h5>

              <p className="mb-0">
                {result.diagnosis}
              </p>

            </div>

          </div>


          {/* Possible Causes */}

          <div className="card shadow mb-4">

            <div className="card-header bg-warning">

              <h5 className="mb-0">
                Possible Causes
              </h5>

            </div>

            <div className="card-body">

              <ul className="mb-0">

                {result.possibleCauses?.map(
                  (cause, index) => (

                    <li key={index} className="mb-2">
                      {cause}
                    </li>

                  )
                )}

              </ul>

            </div>

          </div>


          {/* Solutions */}

          <div className="card shadow mb-4">

            <div className="card-header bg-success text-white">

              <h5 className="mb-0">
                Recommended Solutions
              </h5>

            </div>

            <div className="card-body">

              <ol className="mb-0">

                {result.recommendedSolutions?.map(
                  (solution, index) => (

                    <li key={index} className="mb-2">
                      {solution}
                    </li>

                  )
                )}

              </ol>

            </div>

          </div>


          {/* Cisco Commands */}

          <div className="card shadow mb-4">

            <div className="card-header bg-dark text-white">

              <h5 className="mb-0">
                Cisco Packet Tracer Commands
              </h5>

            </div>

            <div className="card-body">

              {result.ciscoCommands?.map(
                (command, index) => (

                  <div
                    key={index}
                    className="bg-light border rounded p-3 mb-2"
                  >

                    <code>
                      {command}
                    </code>

                  </div>

                )
              )}

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default Troubleshooting;