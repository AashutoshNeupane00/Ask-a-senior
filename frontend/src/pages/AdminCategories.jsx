import { useEffect, useState } from "react";
import { getCategories, createCategory, updateCategory, removeCategory } from "../services/api.js";

const empty = { name: "", description: "" };

// Admin page: create, edit and delete the topics that questions are filed under.
export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null); // null means the form creates a new category
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = () =>
    getCategories()
      .then((data) => setCategories(data.categories))
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  async function run(action, doneMessage) {
    setError("");
    setMessage("");
    try {
      await action();
      setMessage(doneMessage);
      await load();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const saved = editingId
      ? await run(() => updateCategory(editingId, form), "Category updated")
      : await run(() => createCategory(form), "Category added");
    if (saved) {
      setForm(empty);
      setEditingId(null);
    }
  }

  function startEdit(category) {
    setEditingId(category._id);
    setForm({ name: category.name, description: category.description });
  }

  return (
    <>
      <h1>Categories</h1>
      {message && <p className="success" role="status">{message}</p>}
      {error && <p className="error" role="alert">{error}</p>}

      <form className="card form" onSubmit={handleSubmit}>
        <h2>{editingId ? "Edit category" : "Add a category"}</h2>
        <label>
          Name
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} minLength={2} maxLength={30} required />
        </label>
        <label>
          Description
          <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} minLength={3} maxLength={100} required />
        </label>
        <div className="row">
          <button className="button">{editingId ? "Save changes" : "Add category"}</button>
          {editingId && (
            <button type="button" className="button light" onClick={() => (setEditingId(null), setForm(empty))}>Cancel</button>
          )}
        </div>
      </form>

      <section className="card">
        <h2>All categories ({categories.length})</h2>
        {categories.map((c) => (
          <div className="request" key={c._id}>
            <span><b>{c.name}</b> · {c.description}</span>
            <span className="actions-inline">
              <button className="button light small" onClick={() => startEdit(c)}>Edit</button>
              <button
                className="button danger small"
                onClick={() => window.confirm(`Delete "${c.name}"?`) && run(() => removeCategory(c._id), "Category deleted")}
              >
                Delete
              </button>
            </span>
          </div>
        ))}
        <p className="hint">A category that still has questions cannot be deleted.</p>
      </section>
    </>
  );
}
