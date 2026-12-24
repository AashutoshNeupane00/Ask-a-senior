import { useEffect, useState } from "react";
import {
  getCategories,
  createCategory,
  updateCategory,
  removeCategory,
  imageUrl,
} from "../services/api.js";

const empty = { name: "", description: "" };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const load = () =>
    getCategories()
      .then((data) => setCategories(data.categories))
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  function resetForm() {
    setForm(empty);
    setEditingId(null);
    setImageFile(null);
    setPreview("");
  }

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

    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("description", form.description);

    if (imageFile) {
      formData.append("image", imageFile);
    }

    const saved = editingId
      ? await run(() => updateCategory(editingId, formData), "Category updated")
      : await run(() => createCategory(formData), "Category added");

    if (saved) resetForm();
  }

  function startEdit(category) {
    setEditingId(category._id);
    setForm({
      name: category.name,
      description: category.description,
    });
    setImageFile(null);
    setPreview(imageUrl(category.image) || "");
    setError("");
    setMessage("");
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);

    setImageFile(file);
    setPreview(URL.createObjectURL(file));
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
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            minLength={2}
            maxLength={30}
            required
          />
        </label>

        <label>
          Description
          <input
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            minLength={3}
            maxLength={100}
            required
          />
        </label>

        <label>
          Category image (optional)
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
          />
          <span className="hint">JPG, PNG or WebP · Maximum 2 MB</span>
        </label>

        {preview && (
          <div>
            <p className="hint">Image preview</p>
            <img
              src={preview}
              alt="Category preview"
              style={{
                width: "140px",
                height: "100px",
                objectFit: "cover",
                borderRadius: "10px",
              }}
            />
          </div>
        )}

        <div className="row">
          <button className="button">
            {editingId ? "Save changes" : "Add category"}
          </button>

          {editingId && (
            <button
              type="button"
              className="button light"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <section className="card">
        <h2>All categories ({categories.length})</h2>

        {categories.map((c) => (
          <div className="request" key={c._id}>
            <span>
              {c.image && (
                <img
                  src={imageUrl(c.image)}
                  alt={`${c.name} category`}
                  style={{
                    width: "64px",
                    height: "48px",
                    objectFit: "cover",
                    borderRadius: "8px",
                    verticalAlign: "middle",
                    marginRight: "10px",
                  }}
                />
              )}
              <b>{c.name}</b> · {c.description}
            </span>

            <span className="actions-inline">
              <button
                className="button light small"
                onClick={() => startEdit(c)}
              >
                Edit
              </button>

              <button
                className="button danger small"
                onClick={() =>
                  window.confirm(`Delete "${c.name}"?`) &&
                  run(() => removeCategory(c._id), "Category deleted")
                }
              >
                Delete
              </button>
            </span>
          </div>
        ))}

        <p className="hint">
          A category that still has questions cannot be deleted.
        </p>
      </section>
    </>
  );
}
