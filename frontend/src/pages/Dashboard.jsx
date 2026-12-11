export default function Dashboard({ user }) {
  const createdAt = new Date(user.createdAt).toLocaleString("en-GB", {
    dateStyle: "long",
    timeStyle: "short",
  });

  const details = [
    ["Name", user.fullName],
    ["Role", user.role],
    ["Account created", createdAt],
    ["Email", user.email],
    ["College ID", user.collegeId],
    ["Academic year", user.academicYear],
  ];

  return (
    <section className="card dashboard">
      <h1>Dashboard</h1>
      <p>Welcome, {user.fullName}!</p>
      <dl>
        {details.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
