import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/api.js";

const emptyForm = { fullName: "", collegeId: "", email: "", academicYear: "1", password: "", confirmPassword: "" };

export default function Register({ onLogin }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const { confirmPassword, ...details } = form;
    if (details.password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      onLogin(await registerUser({ ...details, academicYear: Number(details.academicYear) }));
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const input = (label, name, type = "text", extra = {}) => (
    <label>
      {label}
      <input type={type} name={name} value={form[name]} onChange={handleChange} required {...extra} />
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
        <select name="academicYear" value={form.academicYear} onChange={handleChange}>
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
      <button className="button" disabled={loading}>{loading ? "Creating account..." : "Create account"}</button>
      <p>Already registered? <Link to="/login">Login</Link></p>
    </form>
  );
}
