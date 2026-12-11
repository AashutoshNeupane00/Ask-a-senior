import { Link } from "react-router-dom";

const features = [
  { icon: "🕶️", title: "Ask anonymously", text: "Juniors ask without showing their name to other students." },
  { icon: "✅", title: "Verified seniors", text: "Only verified 3rd and 4th year students will answer." },
  { icon: "🔺", title: "Upvote what helps", text: "The most useful questions rise to the top." },
];

const categories = ["📚 Courses", "👨‍🏫 Professors", "🏢 Hostel", "💼 Internships", "🎯 Placements"];

export default function Landing({ user }) {
  return (
    <>
      <section className="hero">
        <h1>Got a question? <span>Ask a Senior.</span></h1>
        <p>A safe, anonymous Q&amp;A platform for college students.</p>
        {user ? (
          <p className="welcome">Welcome, {user.fullName}! <Link to="/dashboard">Go to your dashboard</Link></p>
        ) : (
          <div className="actions">
            <Link to="/register" className="button">Get started</Link>
            <Link to="/login" className="button light">I have an account</Link>
          </div>
        )}
      </section>

      <h2>What we are building</h2>
      <section className="grid">
        {features.map((feature) => (
          <article className="card" key={feature.title}>
            <div className="icon">{feature.icon}</div>
            <h3>{feature.title}</h3>
            <p>{feature.text}</p>
          </article>
        ))}
      </section>

      <h2>Topics</h2>
      <ul className="chips">
        {categories.map((category) => <li key={category}>{category}</li>)}
      </ul>
    </>
  );
}
