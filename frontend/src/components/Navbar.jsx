import { Link, NavLink } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="navbar">
      <Link to="/" className="logo">🎓 Ask a Senior</Link>
      <nav>
        <NavLink to="/">Home</NavLink>
        <NavLink to="/login">Login</NavLink>
        <Link to="/register" className="button">Register</Link>
      </nav>
    </header>
  );
}
