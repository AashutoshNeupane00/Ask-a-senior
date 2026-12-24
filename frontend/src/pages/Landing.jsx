import { Link } from "react-router-dom";

const steps = [
  ["Create an account", "Register using your college details."],
  ["Ask a question", "Choose a category and post your question anonymously."],
  ["Get an answer", "Verified senior students can share their experience and advice."],
];

const topics = ["Courses", "Professors", "Hostel", "Internships", "Placements"];

export default function Landing({ user }) {
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>Ask a Senior</h1>
          <p className="lead">
            A platform where junior students can ask questions and get advice
            from verified senior students. Share your doubts and learn from
            the experiences of others in your college.
          </p>

          <div className="actions">
            {user ? (
              <>
                <Link to="/questions" className="button">Browse questions</Link>
                <Link to="/dashboard" className="button light">Dashboard</Link>
              </>
            ) : (
              <>
                <Link to="/register" className="button">Create account</Link>
                <Link to="/login" className="button light">Log in</Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="how">
        <h2>How it works</h2>
        <ol className="steps">
          {steps.map(([title, text]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="sample" aria-label="Example question and answer">
        <div>
          <h2>Question categories</h2>
          <p className="lead">
            Students can ask questions about different parts of college life.
          </p>
          <ul className="chips">
            {topics.map((topic) => (
              <li key={topic}>{topic}</li>
            ))}
          </ul>
        </div>

        <article className="question">
          <div className="vote" aria-hidden="true">▲<span>14</span></div>
          <div className="content">
            <div className="meta">
              <span className="tag">Hostel</span>
              <span>Asked by <b>CuriousFox</b></span>
            </div>
            <h3>Is it worth taking a hostel room in first year?</h3>
            <p>
              I live 40 minutes away and I cannot decide. What changed for you
              after you moved in?
            </p>
            <div className="answer">
              <b>Verified senior, year 4</b>
              <p>
                Staying in a hostel can help you meet other students and
                participate in group study.
              </p>
            </div>
          </div>
        </article>
      </section>
    </>
  );
}
