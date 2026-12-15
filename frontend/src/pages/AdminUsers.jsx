import { useEffect, useState } from "react";
import { getUsers } from "../services/api.js";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUsers()
      .then((data) => setUsers(data.users))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="loading">Loading users...</p>;
  if (error) return <p className="error" role="alert">{error}</p>;

  return (
    <section className="card">
      <h1>Users ({users.length})</h1>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Name</th><th>College ID</th><th>Email</th><th>Role</th><th>Year</th><th>Created</th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.fullName}</td>
                <td>{u.collegeId}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.academicYear}</td>
                <td>{new Date(u.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
