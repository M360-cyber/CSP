import React from "react";

function Profile() {

  const user = JSON.parse(
    localStorage.getItem("user")
  );

  return (
    <div className="container mt-5 mb-5">

      <div className="row justify-content-center">

        <div className="col-md-7">

          <div className="card shadow p-5">

            <div className="text-center">

              <h1>👤</h1>

              <h2>
                User Profile
              </h2>

            </div>

            <hr />

            <div className="mb-3">

              <strong>Name:</strong>

              <p className="form-control">
                {user?.name || "Not available"}
              </p>

            </div>

            <div className="mb-3">

              <strong>Email:</strong>

              <p className="form-control">
                {user?.email || "Not available"}
              </p>

            </div>

            <div className="mb-3">

              <strong>Role:</strong>

              <p className="form-control">
                {user?.role || "Student"}
              </p>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Profile;