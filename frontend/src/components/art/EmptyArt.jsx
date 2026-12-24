// Shown when a list has nothing in it yet.
export default function EmptyArt() {
  return (
    <svg className="empty-art" viewBox="0 0 220 140" aria-hidden="true">
      <rect x="20" y="104" width="180" height="8" fill="#0E2A33" />
      <rect x="120" y="86" width="80" height="18" fill="#1B7F79" />
      <rect x="120" y="86" width="80" height="5" fill="#F5A800" />
      <rect x="34" y="20" width="104" height="54" rx="12" fill="#FFFFFF" stroke="#0E2A33" strokeWidth="3" />
      <path d="M52 74 L46 92 L74 74" fill="#FFFFFF" stroke="#0E2A33" strokeWidth="3" strokeLinejoin="round" />
      <path d="M50 72 H70" stroke="#FFFFFF" strokeWidth="5" />
      <circle cx="62" cy="47" r="5" fill="#0E2A33" />
      <circle cx="86" cy="47" r="5" fill="#0E2A33" />
      <circle cx="110" cy="47" r="5" fill="#0E2A33" />
    </svg>
  );
}
