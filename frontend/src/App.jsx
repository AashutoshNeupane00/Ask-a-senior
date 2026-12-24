import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Landing from "./pages/Landing.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Terms from "./pages/Terms.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import AdminUsers from "./pages/AdminUsers.jsx";
import Questions from "./pages/Questions.jsx";
import AdminPanel from "./pages/AdminPanel.jsx";
import AdminCategories from "./pages/AdminCategories.jsx";
import Profile from "./pages/Profile.jsx";
import Forbidden from "./pages/Forbidden.jsx";
import { getMe } from "./services/api.js";

export default function App() {
  const [user, setUser] = useState(null);
  // True while we check a saved token, so a refresh does not send you to Login.
  const [checking, setChecking] = useState(() => Boolean(localStorage.getItem("token")));

  // Stay logged in after refreshing the page.
  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    getMe()
      .then((data) => setUser(data.user))
      .catch((error) => {
        if (error.status === 401) localStorage.removeItem("token");
      })
      .finally(() => setChecking(false));
  }, []);

  // Reads the latest profile, e.g. after the admin approves a senior request.
  function refreshUser() {
    return getMe().then((data) => setUser(data.user));
  }

  function handleLogin(data) {
    localStorage.setItem("token", data.token);
    setUser(data.user);
    refreshUser().catch(() => {});
  }

  function handleLogout() {
    localStorage.removeItem("token");
    setUser(null);
  }

  if (checking) return <p className="loading">Loading...</p>;

  return (
    <>
      <Navbar user={user} onLogout={handleLogout} />
      <main>
        <Routes>
          <Route path="/" element={<Landing user={user} />} />
          <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />} />
          <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register onLogin={handleLogin} />} />
          <Route path="/dashboard" element={user ? <Dashboard user={user} onRefresh={refreshUser} /> : <Navigate to="/login" />} />
          <Route path="/profile" element={user ? <Profile user={user} onRefresh={refreshUser} /> : <Navigate to="/login" />} />
          <Route path="/questions" element={user ? <Questions user={user} /> : <Navigate to="/login" />} />
          <Route path="/admin" element={!user ? <Navigate to="/login" /> : user.role === "admin" ? <AdminPanel /> : <Forbidden />} />
          <Route
            path="/admin/users"
            element={!user ? <Navigate to="/login" /> : user.role === "admin" ? <AdminUsers /> : <Forbidden />}
          />
          <Route
            path="/admin/categories"
            element={!user ? <Navigate to="/login" /> : user.role === "admin" ? <AdminCategories /> : <Forbidden />}
          />
          <Route path="/terms" element={<Terms />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
