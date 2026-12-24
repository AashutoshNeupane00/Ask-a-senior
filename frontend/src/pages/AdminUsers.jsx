import { useEffect, useState } from "react";
import Avatar from "../components/Avatar.jsx";
import { getUsers, changeUserRole, removeUser } from "../services/api.js";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () =>
    getUsers()
      .then((data) => setUsers(data.users))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  // Runs a change, reloads the list, and shows any error above the table.
  async function run(action) {
    setError("");
    try {
      await action();
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p className="loading">Loading users...</p>;

  return (
    <section className="card">
      <h1>Users ({users.length})</h1>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Name</th><th>College ID</th><th>Email</th><th>Role</th><th>Year</th><th>Created</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td><span className="row"><Avatar user={u} />{u.fullName}</span></td>
                <td>{u.collegeId}</td>
                <td>{u.email}</td>
                <td>
                  {u.role === "admin" ? (
                    "admin"
                  ) : (
                    <select value={u.role} onChange={(e) => run(() => changeUserRole(u._id, e.target.value))} aria-label={`Role of ${u.fullName}`}>
                      <option value="junior">junior</option>
                      <option value="senior">senior</option>
                    </select>
                  )}
                </td>
                <td>{u.academicYear}</td>
                <td>{new Date(u.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</td>
                <td>
                  {u.role !== "admin" && (
                    <button className="button danger small" onClick={() => window.confirm(`Delete ${u.fullName}? Their answers and votes are removed too.`) && run(() => removeUser(u._id))}>
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
