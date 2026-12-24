import { useState } from "react";
import Avatar from "../components/Avatar.jsx";
import { updateProfile, changePassword, removeProfilePicture } from "../services/api.js";

export default function Profile({ user, onRefresh }) {
  const [fullName, setFullName] = useState(user.fullName);
  const [picture, setPicture] = useState(null);
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [message, setMessage] = useState({ text: "", isError: false });

  const say = (text, isError = false) => setMessage({ text, isError });

  async function handleProfile(event) {
    event.preventDefault();
    const body = new FormData();
    body.append("fullName", fullName);
    if (picture) body.append("profilePicture", picture);

    try {
      await updateProfile(body);
      await onRefresh();
      setPicture(null);
      event.target.reset();
      say("Profile updated");
    } catch (err) {
      say(err.message, true);
    }
  }

  async function handlePassword(event) {
    event.preventDefault();
    try {
      const data = await changePassword(passwords);
      setPasswords({ currentPassword: "", newPassword: "" });
      say(data.message);
    } catch (err) {
      say(err.message, true);
    }
  }

  async function handleRemove() {
    try {
      await removeProfilePicture();
      await onRefresh();
      say("Profile picture removed");
    } catch (err) {
      say(err.message, true);
    }
  }

  function handlePicture(event) {
    const file = event.target.files[0];
    if (file && file.size > 2 * 1024 * 1024) {
      event.target.value = "";
      setPicture(null);
      return say("Profile picture must be 2 MB or smaller", true);
    }
    setPicture(file || null);
  }

  return (
    <div className="profile-page">
      <section className="card dashboard">
        <h1>Your profile</h1>
        {message.text && (
          <p className={message.isError ? "error" : "success"} role={message.isError ? "alert" : "status"}>{message.text}</p>
        )}

        <form className="form" onSubmit={handleProfile}>
          <div className="picture-row">
            <Avatar user={user} size="lg" />
            <div>
              <strong>{user.fullName}</strong>
              <span className="hint">{user.role}</span>
            </div>
          </div>
          <label>
            Full name
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} minLength={2} maxLength={50} required />
          </label>
          <label>
            New profile picture (optional)
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePicture} />
          </label>
          <button className="button">Save changes</button>
          {user.role === "admin" && user.profilePicture && (
            <button type="button" className="button light" onClick={handleRemove}>Remove picture</button>
          )}
        </form>
      </section>

      <section className="card dashboard">
        <h2>Change password</h2>
        <form className="form" onSubmit={handlePassword}>
          <label>
            Current password
            <input type="password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} required />
          </label>
          <label>
            New password (8 or more characters)
            <input type="password" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} minLength={8} required />
          </label>
          <button className="button">Update password</button>
        </form>
      </section>
    </div>
  );
}
