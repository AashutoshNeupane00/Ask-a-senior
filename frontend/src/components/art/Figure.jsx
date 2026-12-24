// A simple student figure that wears a mask, because every question here is anonymous.
// Its feet stand at (0, 0), so it can be placed on top of a step.
export default function Figure({ x = 0, y = 0, body = "#1B7F79", scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-15" y="-46" width="30" height="46" rx="9" fill={body} stroke="#0E2A33" strokeWidth="3" />
      <circle cx="0" cy="-62" r="15" fill="#F2F5F3" stroke="#0E2A33" strokeWidth="3" />
      <rect x="-13" y="-68" width="26" height="10" rx="5" fill="#0E2A33" />
      <ellipse cx="-5" cy="-63" rx="2.6" ry="1.6" fill="#F5A800" />
      <ellipse cx="5" cy="-63" rx="2.6" ry="1.6" fill="#F5A800" />
    </g>
  );
}

// A speech bubble with a short symbol or word inside.
export function Bubble({ x = 0, y = 0, width = 56, children, fill = "#FFFFFF" }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="0" y="0" width={width} height="38" rx="10" fill={fill} stroke="#0E2A33" strokeWidth="3" />
      <path d={`M14 38 L8 50 L26 38`} fill={fill} stroke="#0E2A33" strokeWidth="3" strokeLinejoin="round" />
      <path d="M12 36 H26" stroke={fill} strokeWidth="5" />
      <text x={width / 2} y="26" textAnchor="middle" fontSize="20" fontWeight="800" fill="#0E2A33" fontFamily="inherit">
        {children}
      </text>
    </g>
  );
}
