import { useEffect, useState } from "react";
import { getCategories, getQuestions, askQuestion } from "../services/api.js";

const emptyForm = { title: "", body: "", categoryId: "" };

export default function Questions({ user }) {
  const [categories, setCategories] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [category, setCategory] = useState(""); // "" means all topics
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0); // changed to fetch the list again

  // Load the topics once.
  useEffect(() => {
    getCategories()
      .then((data) => {
        setCategories(data.categories);
        setForm((current) => ({ ...current, categoryId: data.categories[0]?._id || "" }));
      })
      .catch((err) => setError(err.message));
  }, []);

  // Load the questions again whenever the filter, the search or "reload" changes.
  useEffect(() => {
    let current = true; // ignore the answer if a newer request has started
    const timer = setTimeout(() => {
      const params = {};
      if (category) params.category = category;
      if (search.trim()) params.search = search.trim();

      getQuestions(params)
        .then((data) => current && (setQuestions(data.questions), setError("")))
        .catch((err) => current && setError(err.message))
        .finally(() => current && setLoading(false));
    }, 300); // wait a moment while the user is still typing

    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [category, search, reload]);

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      const data = await askQuestion(form);
      setMessage(`Your question was posted anonymously as ${data.question.alias}.`);
      setForm({ ...emptyForm, categoryId: form.categoryId });
      setReload((n) => n + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h1>Questions</h1>

      {user.role === "junior" && (
        <form className="card ask" onSubmit={handleSubmit}>
          <h2>Ask anonymously</h2>
          <p className="hint">Your name and college ID are never shown with your question.</p>
          <label>
            Title
            <input name="title" value={form.title} onChange={handleChange} minLength={5} maxLength={120} required />
          </label>
          <label>
            Topic
            <select name="categoryId" value={form.categoryId} onChange={handleChange} required>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </label>
          <label>
            Details
            <textarea name="body" rows="4" value={form.body} onChange={handleChange} minLength={10} maxLength={3000} required />
          </label>
          <button className="button">Post question</button>
        </form>
      )}

      {message && <p className="success" role="status">{message}</p>}
      {error && <p className="error" role="alert">{error}</p>}

      <div className="chips filters">
        <button className={category === "" ? "chip active" : "chip"} onClick={() => setCategory("")}>All topics</button>
        {categories.map((c) => (
          <button key={c._id} className={category === c._id ? "chip active" : "chip"} onClick={() => setCategory(c._id)}>
            {c.name}
          </button>
        ))}
      </div>

      <input
        className="search"
        type="search"
        placeholder="🔍 Search questions by keyword..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {loading ? (
        <p className="loading">Loading questions...</p>
      ) : questions.length === 0 ? (
        <p className="loading">No questions found.</p>
      ) : (
        questions.map((q) => (
          <article className="card question" key={q.id}>
            <div className="meta">
              <span className="tag">{q.category?.name}</span>
              <span>Asked by <b>{q.alias}</b> · {new Date(q.createdAt).toLocaleDateString("en-GB", { dateStyle: "medium" })}</span>
            </div>
            <h3>{q.title}</h3>
            <p>{q.body}</p>
          </article>
        ))
      )}
    </>
  );
}
