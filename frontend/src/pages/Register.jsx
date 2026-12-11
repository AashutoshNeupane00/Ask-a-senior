import { useState } from "react";
import { Link } from "react-router-dom";

export default function Register() {
  const [error, setError] = useState("");

  // The form will be connected to the backend in Sprint 3.
  function handleSubmit(event) {
    event.preventDefault();
    const { password, confirmPassword } = Object.fromEntries(new FormData(event.target));
    setError(password === confirmPassword ? "" : "Passwords do not match");
  }

  const input = (label, name, type = "text", extra = {}) => (
    <label>
      {label}
      <input type={type} name={name} required {...extra} />
    </label>
  );

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h1>Register</h1>
      {error && <p className="error" role="alert">{error}</p>}
      {input("Full name", "fullName", "text", { maxLength: 50 })}
      {input("College ID", "collegeId", "text", { maxLength: 20 })}
      {input("Email", "email", "email", { maxLength: 100 })}
      <label>
        Academic year
        <select name="academicYear">
          <option value="1">1st Year</option>
          <option value="2">2nd Year</option>
          <option value="3">3rd Year</option>
          <option value="4">4th Year</option>
        </select>
      </label>
      {input("Password (8 or more characters)", "password", "password", { minLength: 8 })}
      {input("Confirm password", "confirmPassword", "password", { minLength: 8 })}
      <label className="check">
        <input type="checkbox" required />
        <span>I agree to the <Link to="/terms" target="_blank">Terms and Conditions</Link></span>
      </label>
      <button className="button">Create account</button>
      <p>Already registered? <Link to="/login">Login</Link></p>
    </form>
  );
}
