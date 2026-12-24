import { useEffect, useState } from "react";
import EmptyArt from "../components/art/EmptyArt.jsx";
import {
  getCategories,
  getQuestions,
  askQuestion,
  upvoteQuestion,
  answerQuestion,
  pinQuestion,
  deleteQuestion,
  deleteAnswer,
  updateQuestion,
  deleteMyQuestion,
  updateAnswer,
  deleteMyAnswer,
} from "../services/api.js";

const emptyForm = { title: "", body: "", categoryId: "" };

// One question with its answers, vote button and the buttons for the user's role.
function QuestionCard({ q, user, categories, onChange, onError }) {
  const [answer, setAnswer] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [editing, setEditing] = useState(false); // editing my own question
  const [draft, setDraft] = useState({ title: q.title, body: q.body, categoryId: q.category?.id });
  const [editingAnswer, setEditingAnswer] = useState(null); // { id, body } of my answer being edited

  // Runs an action, then reloads the list. Errors are shown at the top of the page.
  async function run(action) {
    try {
      await action();
      await onChange();
    } catch (err) {
      onError(err.message);
    }
  }

  async function handleAnswer(event) {
    event.preventDefault();
    await run(async () => {
      await answerQuestion(q.id, { body: answer, isAnonymous: anonymous });
      setAnswer("");
    });
  }

  async function handleEdit(event) {
    event.preventDefault();
    await run(async () => {
      await updateQuestion(q.id, draft);
      setEditing(false);
    });
  }

  async function handleAnswerEdit(event) {
    event.preventDefault();
    await run(async () => {
      await updateAnswer(editingAnswer.id, { body: editingAnswer.body });
      setEditingAnswer(null);
    });
  }

  const isAdmin = user.role === "admin";

  return (
    <article className={q.isPinned ? "card question pinned" : "card question"}>
      <button className={q.upvoted ? "vote voted" : "vote"} onClick={() => run(() => upvoteQuestion(q.id))} title="Upvote">
        ▲<span>{q.upvotes}</span>
      </button>

      <div className="content">
        <div className="meta">
          {q.isPinned && <span className="tag pin">Pinned</span>}
          <span className="tag">{q.category?.name}</span>
          <span>Asked by <b>{q.alias}</b> · {new Date(q.createdAt).toLocaleDateString("en-GB", { dateStyle: "medium" })}</span>
        </div>
        {editing ? (
          <form className="answer-form" onSubmit={handleEdit}>
            <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} minLength={5} maxLength={120} required />
            <select value={draft.categoryId} onChange={(e) => setDraft({ ...draft, categoryId: e.target.value })}>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <textarea rows="4" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} minLength={10} maxLength={3000} required />
            <div className="row">
              <button className="button small">Save</button>
              <button type="button" className="button light small" onClick={() => setEditing(false)}>Cancel</button>
            </div>
          </form>
        ) : (
          <>
            <h3>{q.title}{q.edited && <span className="hint"> (edited)</span>}</h3>
            <p>{q.body}</p>
            {q.isMine && (
              <div className="row admin-actions">
                <button className="button light small" onClick={() => setEditing(true)}>Edit</button>
                <button className="button danger small" onClick={() => window.confirm("Delete your question?") && run(() => deleteMyQuestion(q.id))}>Delete</button>
              </div>
            )}
          </>
        )}

        <p className="hint">{q.answers.length} senior answer{q.answers.length === 1 ? "" : "s"}</p>
        {q.answers.map((a) => (
          <div className="answer" key={a.id}>
            <b>{a.seniorName ? `Verified senior: ${a.seniorName}, year ${a.seniorYear}` : "Verified senior (anonymous)"}</b>
            {editingAnswer?.id === a.id ? (
              <form className="answer-form" onSubmit={handleAnswerEdit}>
                <textarea rows="3" value={editingAnswer.body} onChange={(e) => setEditingAnswer({ ...editingAnswer, body: e.target.value })} minLength={10} maxLength={3000} required />
                <div className="row">
                  <button className="button small">Save</button>
                  <button type="button" className="button light small" onClick={() => setEditingAnswer(null)}>Cancel</button>
                </div>
              </form>
            ) : (
              <>
                <p>{a.body}{a.edited && <span className="hint"> (edited)</span>}</p>
                {a.isMine && (
                  <div className="row">
                    <button className="button light small" onClick={() => setEditingAnswer({ id: a.id, body: a.body })}>Edit answer</button>
                    <button className="button danger small" onClick={() => window.confirm("Delete your answer?") && run(() => deleteMyAnswer(a.id))}>Delete answer</button>
                  </div>
                )}
              </>
            )}
            {isAdmin && (
              <button className="button danger small" onClick={() => window.confirm("Remove this answer?") && run(() => deleteAnswer(a.id))}>
                Remove answer
              </button>
            )}
          </div>
        ))}

        {user.role === "senior" && (
          <form className="answer-form" onSubmit={handleAnswer}>
            <textarea rows="3" placeholder="Share your advice..." value={answer} onChange={(event) => setAnswer(event.target.value)} minLength={10} maxLength={3000} required />
            <div className="row">
              <label className="check">
                <input type="checkbox" checked={anonymous} onChange={(event) => setAnonymous(event.target.checked)} />
                Answer anonymously
              </label>
              <button className="button">Post answer</button>
            </div>
          </form>
        )}
        {user.role === "junior" && <p className="hint">Only verified 3rd and 4th year seniors can answer.</p>}

        {isAdmin && (
          <div className="row admin-actions">
            <button className="button light small" onClick={() => run(() => pinQuestion(q.id))}>{q.isPinned ? "Unpin" : "Pin"}</button>
            <button className="button danger small" onClick={() => window.confirm("Delete this question?") && run(() => deleteQuestion(q.id))}>
              Delete question
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export default function Questions({ user }) {
  const [categories, setCategories] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [category, setCategory] = useState(""); // "" means all topics
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("top");
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0); // changed to fetch the list again
  // On wide screens the ask form starts open. On phones it starts closed to keep the list in view.
  const [askOpen, setAskOpen] = useState(() => window.matchMedia("(min-width: 900px)").matches);

  // Load the topics once.
  useEffect(() => {
    getCategories()
      .then((data) => {
        setCategories(data.categories);
        setForm((current) => ({ ...current, categoryId: data.categories[0]?._id || "" }));
      })
      .catch((err) => setError(err.message));
  }, []);

  // Load the questions again whenever the filter, search, sort or "reload" changes.
  useEffect(() => {
    let current = true; // ignore the answer if a newer request has started
    const timer = setTimeout(() => {
      const params = { sort };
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
  }, [category, search, sort, reload]);

  const refresh = () => setReload((n) => n + 1);
  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      const data = await askQuestion(form);
      setMessage(`Your question was posted anonymously as ${data.question.alias}.`);
      setForm({ ...emptyForm, categoryId: form.categoryId });
      refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="feed-layout">
      <section className="feed">
        <h1>Questions</h1>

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

        <div className="row search-row">
          <input
            className="search"
            type="search"
            placeholder="Search questions by keyword"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort by">
            <option value="top">Most upvoted</option>
            <option value="newest">Newest</option>
          </select>
        </div>

        {loading ? (
          <p className="loading">Loading questions...</p>
        ) : questions.length === 0 ? (
          <div className="empty">
            <EmptyArt />
            <p>No questions match yet.</p>
            {user.role === "junior" && <p className="hint">Be the first to ask.</p>}
          </div>
        ) : (
          questions.map((q) => <QuestionCard key={q.id} q={q} user={user} categories={categories} onChange={refresh} onError={setError} />)
        )}
      </section>
      <aside className="rail">
        {user.role === "junior" ? (
          <details open={askOpen} onToggle={(e) => setAskOpen(e.currentTarget.open)} className="ask-box">
            <summary>Ask a question</summary>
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
          </details>
        ) : (
          <div className="card">
            <h2>{user.role === "senior" ? "Share what you know" : "Moderating"}</h2>
            <p className="hint">
              {user.role === "senior"
                ? "Open a question and post your answer. You can answer anonymously."
                : "Use the buttons under each question to pin or remove it."}
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
