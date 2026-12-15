import { Link, NavLink } from "react-router-dom";

export default function Navbar({ user, onLogout }) {
  return (
    <header className="navbar">
      <Link to="/" className="logo">🎓 Ask a Senior</Link>
      <nav>
        <NavLink to="/">Home</NavLink>
        {user && <NavLink to="/dashboard">Dashboard</NavLink>}
        {user && <NavLink to="/questions">Questions</NavLink>}
        {user?.role === "admin" && <NavLink to="/admin/users">Users</NavLink>}
        {user ? (
          <button className="button light" onClick={onLogout}>Log out</button>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <Link to="/register" className="button">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}
