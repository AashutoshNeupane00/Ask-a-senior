import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAdminDashboard, decideVerification } from "../services/api.js";

const labels = { questions: "Active questions", answers: "Senior answers", upvotes: "Total upvotes", pinned: "Pinned topics" };

export default function AdminPanel() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = () =>
    getAdminDashboard()
      .then(setData)
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  async function decide(id, status) {
    setError("");
    try {
      await decideVerification(id, status);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!data && !error) return <p className="loading">Loading...</p>;

  return (
    <>
      <h1>Admin</h1>
      {error && <p className="error" role="alert">{error}</p>}

      {data && (
        <>
          <section className="stats">
            {Object.entries(labels).map(([key, label]) => (
              <div className="card" key={key}>
                <b>{data.stats[key]}</b>
                <span>{label}</span>
              </div>
            ))}
          </section>

          <section className="card">
            <h2>Senior verification requests</h2>
            {data.requests.length === 0 && <p className="hint">No requests are waiting.</p>}
            {data.requests.map((r) => (
              <div className="request" key={r.id}>
                <span>
                  <b>{r.fullName}</b> · ID {r.collegeId} · Year {r.academicYear} · {r.email}
                </span>
                <span className="actions-inline">
                  <button className="button" onClick={() => decide(r.id, "approved")}>Approve</button>
                  <button className="button danger" onClick={() => decide(r.id, "rejected")}>Reject</button>
                </span>
              </div>
            ))}
          </section>

          <p>
            <Link to="/admin/users">Manage users</Link> · <Link to="/admin/categories">Manage categories</Link> · <Link to="/questions">Moderate questions</Link>
          </p>
        </>
      )}
    </>
  );
}
