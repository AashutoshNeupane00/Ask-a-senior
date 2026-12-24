import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import MaskArt from "../components/art/MaskArt.jsx";
import { registerUser } from "../services/api.js";

const emptyForm = { fullName: "", collegeId: "", email: "", academicYear: "1", password: "", confirmPassword: "" };

export default function Register({ onLogin }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [picture, setPicture] = useState(null);
  const [preview, setPreview] = useState(null);
  const navigate = useNavigate();

  // Show the chosen picture before it is uploaded, and free the preview when it changes.
  useEffect(() => {
    if (!picture) return setPreview(null);
    const url = URL.createObjectURL(picture);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [picture]);

  function handlePicture(event) {
    const file = event.target.files[0];
    if (file && file.size > 2 * 1024 * 1024) {
      setError("Profile picture must be 2 MB or smaller");
      event.target.value = "";
      return setPicture(null);
    }
    setError("");
    setPicture(file || null);
  }

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const { confirmPassword, ...details } = form;
    if (details.password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!picture) {
      setError("Please choose a profile picture");
      return;
    }

    // Files cannot be sent as JSON, so the form goes as FormData.
    const body = new FormData();
    Object.entries(details).forEach(([key, value]) => body.append(key, value));
    body.append("profilePicture", picture);

    setLoading(true);
    try {
      onLogin(await registerUser(body));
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
    <div className="auth">
      <aside className="auth-art">
        <MaskArt />
        <p>Your name stays hidden. Questions are posted under a random alias.</p>
      </aside>
    <form className="card form" onSubmit={handleSubmit}>
      <h1>Create your account</h1>
      {error && <p className="error" role="alert">{error}</p>}
      <label className="picture-field">
        Profile picture (JPG, PNG or WebP, max 2 MB)
        <span className="picture-row">
          {preview ? <img className="avatar avatar-lg" src={preview} alt="Your chosen profile" /> : <span className="avatar avatar-lg">?</span>}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePicture} required />
        </span>
      </label>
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
      <p>Already registered? <Link to="/login">Log in</Link></p>
    </form>
    </div>
  );
}
