import React, { useEffect, useState } from "react";
import API from "../services/api";
import socket from "../services/socket";
import { useNavigate } from "react-router-dom";

function NetworkTests() {

  const navigate = useNavigate();

  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [liveMessage, setLiveMessage] = useState("");
  const [flashedId, setFlashedId] = useState(null);

  /*
  ========================================
  LOAD TEST HISTORY
  ========================================
  */

  const loadTests = async () => {

    try {

      const response = await API.get("/tests");

      if (response.data.success) {

        setTests(
          response.data.tests
        );

      }

    } catch (err) {

      console.error(err);

      setError(
        err.response?.data?.message ||
        "Unable to load network tests."
      );

    } finally {

      setLoading(false);

    }
  };


  /*
  ========================================
  LOAD WHEN PAGE OPENS
  ========================================
  */

  useEffect(() => {

    loadTests();

  }, []);


  /*
  ========================================
  LIVE FEED: new tests appear instantly
  ========================================
  */

  useEffect(() => {
    const onNewTest = ({ test, message }) => {
      setTests((prev) => [test, ...prev]);
      setLiveMessage(message);
      setFlashedId(test._id);
      setTimeout(() => setFlashedId(null), 2000);
      setTimeout(() => setLiveMessage(""), 4000);
    };

    socket.on("test:new", onNewTest);
    return () => socket.off("test:new", onNewTest);
  }, []);


  /*
  ========================================
  DELETE TEST
  ========================================
  */

  const deleteTest = async (id) => {

    if (!window.confirm(
      "Are you sure you want to delete this test?"
    )) {
      return;
    }

    try {

      await API.delete(`/tests/${id}`);

      setTests(
        tests.filter(
          (test) => test._id !== id
        )
      );

    } catch (err) {

      alert(
        err.response?.data?.message ||
        "Unable to delete test."
      );

    }

  };


  /*
  ========================================
  REPLAY A SAVED TEST ON THE PACKET TRACER DIAGRAM
  ========================================
  */

  const replayTest = (test) => {
    navigate("/packet-tracer", {
      state: {
        replay: {
          device: test.device,
          src: test.sourceIP,
          dst: test.destinationIP,
          result: test.pingResult,
        },
      },
    });
  };


  /*
  ========================================
  EXPORT TEST HISTORY AS CSV (opens in Excel)
  ========================================
  */

  const exportCSV = () => {
    const header = [
      "No",
      "Device",
      "Source IP",
      "Destination IP",
      "Ping Result",
      "Description",
      "Date & Time",
    ];

    // quote every value; a leading = + - @ is neutralised so Excel never runs it as a formula
    const cell = (value) => {
      let text = String(value === undefined || value === null ? "" : value);
      if (/^[=+\-@]/.test(text)) text = "'" + text;
      return '"' + text.replace(/"/g, '""') + '"';
    };

    const rows = tests.map((test, index) => [
      index + 1,
      test.device,
      test.sourceIP,
      test.destinationIP,
      test.pingResult,
      test.description || "",
      test.createdAt ? new Date(test.createdAt).toLocaleString() : "",
    ]);

    const csv = [header, ...rows]
      .map((row) => row.map(cell).join(","))
      .join("\r\n");

    // the BOM makes Excel read the file as UTF-8
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "network-tests-" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };


  /*
  ========================================
  FORMAT DATE
  ========================================
  */

  const formatDate = (date) => {

    if (!date) return "-";

    return new Date(date).toLocaleString();

  };


  /*
  ========================================
  STATISTICS
  ========================================
  */

  const successfulTests =
    tests.filter(
      (test) =>
        test.pingResult === "Successful"
    ).length;

  const failedTests =
    tests.length - successfulTests;


  /*
  ========================================
  LOADING
  ========================================
  */

  if (loading) {

    return (

      <div className="container mt-5">

        <div className="text-center">

          <div
            className="spinner-border text-primary"
            role="status"
          />

          <p className="mt-3">
            Loading network test history...
          </p>

        </div>

      </div>

    );

  }


  return (

    <div className="container-fluid mt-4 mb-5">

      {/* =================================
          HEADER
      ================================= */}

      <div className="mb-4">

        <h2>
          Network Test History
        </h2>

        <p className="text-muted">

          View network connectivity tests
          stored in the Secure Campus Network
          database.

        </p>

      </div>


      {/* =================================
          LIVE FEED BANNER
      ================================= */}

      {liveMessage && (
        <div className="alert alert-success py-2">
          🟢 Live: {liveMessage}
        </div>
      )}


      {/* =================================
          ERROR
      ================================= */}

      {error && (

        <div className="alert alert-danger">

          {error}

        </div>

      )}


      {/* =================================
          STATISTICS
      ================================= */}

      <div className="row g-4 mb-4">


        <div className="col-md-4">

          <div className="card shadow border-0">

            <div className="card-body text-center">

              <h6 className="text-muted">
                Total Tests
              </h6>

              <h2 className="text-primary">
                {tests.length}
              </h2>

            </div>

          </div>

        </div>


        <div className="col-md-4">

          <div className="card shadow border-0">

            <div className="card-body text-center">

              <h6 className="text-muted">
                Successful Tests
              </h6>

              <h2 className="text-success">
                {successfulTests}
              </h2>

            </div>

          </div>

        </div>


        <div className="col-md-4">

          <div className="card shadow border-0">

            <div className="card-body text-center">

              <h6 className="text-muted">
                Failed Tests
              </h6>

              <h2 className="text-danger">
                {failedTests}
              </h2>

            </div>

          </div>

        </div>

      </div>


      {/* =================================
          TEST TABLE
      ================================= */}

      <div className="card shadow">

        <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">

          <strong>
            Connectivity Test Records
          </strong>

          <div className="d-flex gap-2">

            <button
              className="btn btn-success btn-sm"
              onClick={exportCSV}
              disabled={tests.length === 0}
            >
              ⬇ Export CSV
            </button>

            <button
              className="btn btn-light btn-sm"
              onClick={loadTests}
            >
              Refresh
            </button>

          </div>

        </div>


        <div className="card-body p-0">

          {tests.length === 0 ? (

            <div className="text-center p-5">

              <h4>
                No network tests found
              </h4>

              <p className="text-muted">

                Run a test from the Packet
                Tracer Lab to create a record.

              </p>

            </div>

          ) : (

            <div className="table-responsive">

              <table className="table table-hover table-bordered mb-0">

                <thead className="table-light">

                  <tr>

                    <th>#</th>

                    <th>Device</th>

                    <th>Source IP</th>

                    <th>Destination IP</th>

                    <th>Ping Result</th>

                    <th>Description</th>

                    <th>Date & Time</th>

                    <th>Action</th>

                  </tr>

                </thead>


                <tbody>

                  {tests.map(
                    (test, index) => (

                      <tr
                        key={test._id}
                        style={{
                          transition: "background-color 0.6s ease",
                          backgroundColor:
                            flashedId === test._id ? "#d1f7dd" : "transparent",
                        }}
                      >

                        <td>
                          {index + 1}
                        </td>

                        <td>

                          <strong>
                            {test.device}
                          </strong>

                        </td>

                        <td>

                          <code>
                            {test.sourceIP}
                          </code>

                        </td>

                        <td>

                          <code>
                            {test.destinationIP}
                          </code>

                        </td>

                        <td>

                          {test.pingResult ===
                            "Successful" ? (

                            <span className="badge bg-success">

                              Successful

                            </span>

                          ) : (

                            <span className="badge bg-danger">

                              {test.pingResult}

                            </span>

                          )}

                        </td>

                        <td>

                          {test.description ||
                            "No description"}

                        </td>

                        <td>

                          {formatDate(
                            test.createdAt
                          )}

                        </td>

                        <td>

                          <button
                            className="btn btn-sm btn-primary me-2"
                            onClick={() => replayTest(test)}
                          >

                            ▶ Replay

                          </button>

                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() =>
                              deleteTest(test._id)
                            }
                          >

                            Delete

                          </button>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>


      {/* =================================
          INFORMATION
      ================================= */}

      <div className="alert alert-info mt-4">

        <h5>
          Network Testing Workflow
        </h5>

        <ol className="mb-0">

          <li>
            Configure the network in Cisco
            Packet Tracer.
          </li>

          <li>
            Perform connectivity testing
            using ping.
          </li>

          <li>
            Enter the test information in
            the Packet Tracer Lab.
          </li>

          <li>
            Save the result to MongoDB.
          </li>

          <li>
            Review the test history here.
          </li>

        </ol>

      </div>

    </div>

  );

}

export default NetworkTests;