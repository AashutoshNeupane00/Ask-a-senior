import { useState } from "react";
import { requestVerification } from "../services/api.js";
import Avatar from "../components/Avatar.jsx";

export default function Dashboard({ user, onRefresh }) {
  const [year, setYear] = useState("3");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const createdAt = new Date(user.createdAt).toLocaleString("en-GB", {
    dateStyle: "long",
    timeStyle: "short",
  });

  const details = [
    ["Name", user.fullName],
    ["Role", user.role],
    ["Account created", createdAt],
    ["Email", user.email],
    ["College ID", user.collegeId],
    ["Academic year", user.academicYear],
  ];

  async function handleVerify(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      const data = await requestVerification(Number(year));
      setMessage(data.message);
      await onRefresh();
    } catch (err) {
      setError(err.message);
    }
  }

  const waiting = user.verification === "pending";

  return (
    <div className="two-col">
      <section className="card dashboard">
        <h1>Dashboard</h1>
        <p className="welcome-row"><Avatar user={user} size="lg" /> Welcome, {user.fullName}!</p>
        <dl>
          {details.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {user.role === "junior" && (
        <section className="card dashboard verify">
          <h2>Become a verified senior</h2>
          <p className="hint">Only 3rd and 4th year students can answer questions. The admin checks every request.</p>
          {user.verification === "rejected" && <p className="error">Your last request was rejected. You can apply again.</p>}
          {message && <p className="success" role="status">{message}</p>}
          {error && <p className="error" role="alert">{error}</p>}
          {waiting ? (
            <p>Your request is waiting for the admin.</p>
          ) : (
            <form className="row" onSubmit={handleVerify}>
              <select value={year} onChange={(event) => setYear(event.target.value)}>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
              <button className="button">Request verification</button>
            </form>
          )}
        </section>
      )}
    </div>
  );
}
