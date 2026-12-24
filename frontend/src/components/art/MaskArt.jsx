import Figure, { Bubble } from "./Figure.jsx";

// Shown beside the login and register forms.
export default function MaskArt() {
  return (
    <svg className="mask-art" viewBox="0 0 360 280" role="img" aria-label="A masked student standing on a step, next to a speech bubble.">
      <circle cx="270" cy="60" r="34" fill="#F5A800" />
      <rect x="30" y="220" width="300" height="50" fill="#0E2A33" />
      <rect x="30" y="220" width="300" height="9" fill="#F5A800" />
      <rect x="200" y="170" width="130" height="50" fill="#1B7F79" />
      <rect x="200" y="170" width="130" height="9" fill="#F5A800" />
      <Figure x={110} y={220} scale={1.5} body="#F5A800" />
      <Bubble x={150} y={60} width={84}>Hi!</Bubble>
    </svg>
  );
}
