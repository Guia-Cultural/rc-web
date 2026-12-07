export function GuideIllustration({ kind = "mk" }) {
  if (kind === "sa") {
    return (
      <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="400" height="220" fill="#E4F3FF" />
        <rect y="180" width="400" height="40" fill="#CBD5E1" />
        <rect x="80" y="60" width="200" height="120" rx="8" fill="#fff" stroke="#0F172A" strokeWidth="3" />
        <rect x="150" y="34" width="60" height="26" rx="6" fill="#fff" stroke="#0F172A" strokeWidth="3" />
        <path d="M180 39v16M172 47h16" stroke="#E8222B" strokeWidth="5" strokeLinecap="round" />
        <path d="M180 86v24M168 98h24" stroke="#E8222B" strokeWidth="8" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={106 + i * 36} y="120" width="22" height="26" fill="#9BD1F5" />
        ))}
        <rect x="164" y="150" width="32" height="30" fill="#0F172A" />
        <g transform="translate(270 140)">
          <rect width="100" height="44" rx="8" fill="#fff" stroke="#0F172A" strokeWidth="3" />
          <rect x="60" y="8" width="30" height="20" fill="#9BD1F5" />
          <rect y="26" width="100" height="6" fill="#E8222B" />
          <circle cx="24" cy="46" r="9" fill="#0F172A" />
          <circle cx="76" cy="46" r="9" fill="#0F172A" />
          <rect x="38" y="-8" width="24" height="8" fill="#E8222B" />
        </g>
      </svg>
    );
  }

  if (kind === "se") {
    return (
      <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="400" height="220" fill="#DCE8FF" />
        <rect y="180" width="400" height="40" fill="#BCC6D6" />
        <path
          d="M200 24l62 22v56c0 36-26 58-62 72c-36-14-62-36-62-72V46Z"
          fill="#1E3A8A"
          stroke="#FFD21F"
          strokeWidth="6"
        />
        <path
          d="M200 62l12 24h26l-21 16 8 26-25-16-25 16 8-26-21-16h26Z"
          fill="#FFD21F"
        />
        <g transform="translate(18 150)">
          <rect width="96" height="30" rx="8" fill="#fff" stroke="#0F172A" strokeWidth="3" />
          <rect x="26" y="-10" width="44" height="14" rx="4" fill="#fff" stroke="#0F172A" strokeWidth="3" />
          <rect x="34" y="-16" width="28" height="6" fill="#E8222B" />
          <circle cx="22" cy="32" r="9" fill="#0F172A" />
          <circle cx="74" cy="32" r="9" fill="#0F172A" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="220" fill="#DDF1FF" />
      <rect y="176" width="400" height="44" fill="#E9DEC4" />
      <rect x="60" y="70" width="280" height="110" rx="10" fill="#fff" stroke="#0F172A" strokeWidth="3" />
      <path d="M50 70L80 42H320L350 70Z" fill="#2BAE5E" stroke="#0F172A" strokeWidth="3" />
      <path d="M50 70H350" stroke="#fff" strokeWidth="8" strokeDasharray="24 24" />
      <rect x="170" y="114" width="60" height="66" rx="4" fill="#0F172A" />
      <rect x="86" y="100" width="62" height="50" rx="6" fill="#9BD1F5" stroke="#0F172A" strokeWidth="3" />
      <rect x="252" y="100" width="62" height="50" rx="6" fill="#9BD1F5" stroke="#0F172A" strokeWidth="3" />
      <circle cx="105" cy="144" r="10" fill="#E8222B" />
      <circle cx="127" cy="144" r="10" fill="#FF9F1C" />
      <circle cx="275" cy="144" r="10" fill="#7BC043" />
    </svg>
  );
}
