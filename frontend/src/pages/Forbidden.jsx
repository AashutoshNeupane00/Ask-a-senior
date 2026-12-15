import { Link } from "react-router-dom";

export default function Forbidden() {
  return (
    <section className="card dashboard">
      <h1>403 – Not allowed</h1>
      <p>You do not have permission to view this page.</p>
      <Link to="/dashboard" className="button">Back to dashboard</Link>
    </section>
  );
}
