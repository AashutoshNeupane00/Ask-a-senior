import Figure, { Bubble } from "./Figure.jsx";

// The staircase: first-years ask on the lower steps, seniors answer from the upper ones.
export default function HeroArt() {
  const steps = [0, 1, 2, 3, 4];

  return (
    <svg className="hero-art" viewBox="0 0 640 500" role="img" aria-label="Masked students on a staircase. Juniors on the lower steps ask questions and seniors on the upper steps answer.">
      <circle cx="520" cy="86" r="46" fill="#F5A800" />
      <path d="M30 120h120M60 146h80M470 190h120" stroke="#0E2A33" strokeWidth="3" strokeLinecap="round" opacity=".18" />

      {steps.map((i) => (
        <g key={i}>
          <rect x={40 + i * 110} y={420 - i * 70} width="110" height={60 + i * 70} fill={i % 2 ? "#1B7F79" : "#0E2A33"} />
          <rect x={40 + i * 110} y={420 - i * 70} width="110" height="10" fill="#F5A800" />
        </g>
      ))}
      <rect x="40" y="478" width="560" height="4" fill="#0E2A33" />

      {/* path of an answer climbing back down to the person who asked */}
      <path d="M430 150 C 380 120, 250 120, 150 300" fill="none" stroke="#0E2A33" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />

      <Figure x={95} y={420} body="#F5A800" />
      <Figure x={205} y={350} body="#F5A800" />
      <Figure x={425} y={210} body="#1B7F79" />
      <Figure x={535} y={140} body="#1B7F79" />

      <Bubble x={60} y={296} width={52}>?</Bubble>
      <Bubble x={168} y={226} width={52}>?</Bubble>
      <Bubble x={398} y={86} width={64} fill="#F5A800">✓</Bubble>
    </svg>
  );
}
