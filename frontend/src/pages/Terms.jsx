const terms = [
  ["Using Ask a Senior", "This platform is for college students to ask for and share advice. By registering you agree to these terms."],
  ["Your account", "Give your real name, college ID and academic year. Keep your password private. One account per student."],
  ["Anonymity", "Your name will be hidden from other students when you post anonymously. It is not hidden from the system: your account details are stored, and administrators may review activity to deal with abuse."],
  ["Respectful behaviour", "Do not bully, harass, threaten or insult anyone, including students and teachers. Do not post private information, spam or illegal content, and do not help others cheat."],
  ["Advice from seniors", "Answers are personal experience, not official college advice. Check important information with your college."],
  ["Moderation", "Administrators may remove content or suspend accounts that break these terms."],
  ["Your data", "We store your name, college ID, email, academic year and a hashed password to run the platform. We do not sell your data."],
  ["Changes", "These terms may be updated as the project develops."],
];

export default function Terms() {
  return (
    <article className="card terms">
      <h1>Terms and Conditions</h1>
      <p>Ask a Senior is a student project.</p>
      {terms.map(([title, text], index) => (
        <section key={title}>
          <h2>{index + 1}. {title}</h2>
          <p>{text}</p>
        </section>
      ))}
    </article>
  );
}
