import { Link } from "react-router-dom";
import HeroArt from "../components/art/HeroArt.jsx";

const steps = [
  ["Ask under an alias", "Pick a topic and write your question. Other students see a random name like CuriousFox, never yours."],
  ["A verified senior replies", "Only 3rd and 4th year students the admin has approved can answer, and they can answer anonymously too."],
  ["Upvote what helped", "The questions many people share rise to the top, so the next student finds the answer first."],
];

const topics = ["Courses", "Professors", "Hostel", "Internships", "Placements"];

export default function Landing({ user }) {
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>Someone a step ahead has already been through this.</h1>
          <p className="lead">
            Ask the question you would not say out loud. Verified 3rd and 4th year students answer with what they wish they had known.
          </p>
          {user ? (
            <div className="actions">
              <Link to="/questions" className="button">Browse questions</Link>
              <Link to="/dashboard" className="button light">Your dashboard</Link>
            </div>
          ) : (
            <div className="actions">
              <Link to="/register" className="button">Create account</Link>
              <Link to="/login" className="button light">Log in</Link>
            </div>
          )}
        </div>
        <HeroArt />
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
          <h2>What a thread looks like</h2>
          <p className="lead">Your name and college ID stay hidden. Seniors show their year, or nothing at all if they prefer.</p>
          <ul className="chips">
            {topics.map((topic) => <li key={topic}>{topic}</li>)}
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
            <p>I live 40 minutes away and I cannot decide. What changed for you after you moved in?</p>
            <div className="answer">
              <b>Verified senior, year 4</b>
              <p>Take it for the first semester. You meet your batch there, and that is where most study groups start.</p>
            </div>
          </div>
        </article>
      </section>
    </>
  );
}
