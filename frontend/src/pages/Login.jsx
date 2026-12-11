import { Link } from "react-router-dom";

export default function Login() {
  // The form will be connected to the backend in Sprint 3.
  const handleSubmit = (event) => event.preventDefault();

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h1>Login</h1>
      <label>
        Email
        <input type="email" name="email" required />
      </label>
      <label>
        Password
        <input type="password" name="password" required />
      </label>
      <button className="button">Login</button>
      <p>New here? <Link to="/register">Create an account</Link></p>
    </form>
  );
}
