import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import Avatar from "./Avatar.jsx";
import Logo from "./Logo.jsx";

export default function Navbar({ user, onLogout }) {
  const [open, setOpen] = useState(false); // the menu on small screens

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="logo" onClick={() => setOpen(false)}>
          <Logo /> Ask a Senior
        </Link>
        <button className="menu-toggle" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
        <nav id="main-nav" className={open ? "open" : ""} onClick={() => setOpen(false)}>
          <NavLink to="/">Home</NavLink>
          {user && <NavLink to="/dashboard">Dashboard</NavLink>}
          {user && <NavLink to="/questions">Questions</NavLink>}
          {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
          {user ? (
            <>
              <NavLink to="/profile" className="nav-profile" title="Your profile">
                <Avatar user={user} />
                <span className="nav-name">{user.fullName}</span>
              </NavLink>
              <button className="button light small" onClick={onLogout}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <Link to="/register" className="button small">Create account</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
