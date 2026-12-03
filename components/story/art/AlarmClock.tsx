/**
 * Despertador em vetor chato, no estilo das ilustrações dos vídeos da Casa
 * Brasília: corpo terracota com sombra em meia-lua, mostrador pêssego, sinos,
 * pezinhos e um brilho no vidro. Desenho original, só com as cores da marca.
 */
export function AlarmClock({ className }: { className?: string }) {
  const body = "#b9522f";
  const shade = "#8a3a22";
  const rim = "#6e2b18";
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    const r1 = i % 3 === 0 ? 40 : 43;
    return { x1: 100 + Math.sin(a) * r1, y1: 116 - Math.cos(a) * r1, x2: 100 + Math.sin(a) * 46, y2: 116 - Math.cos(a) * 46 };
  });
  return (
    <svg className={className} viewBox="0 0 200 214" aria-hidden="true" focusable="false">
      {/* pés */}
      <path d="M64 168 46 200l26-20Z" fill={shade} />
      <path d="M136 168 154 200l-26-20Z" fill={shade} />
      {/* sinos */}
      <g transform="rotate(-32 60 50)">
        <path d="M32 58a28 24 0 0 1 56 0Z" fill={body} />
        <path d="M44 48a14 8 0 0 1 18-8" stroke="#fff" strokeOpacity=".35" strokeWidth="4" strokeLinecap="round" fill="none" />
        <rect x="56" y="58" width="8" height="8" fill={shade} />
      </g>
      <g transform="rotate(32 140 50)">
        <path d="M112 58a28 24 0 0 1 56 0Z" fill={body} />
        <path d="M124 48a14 8 0 0 1 18-8" stroke="#fff" strokeOpacity=".35" strokeWidth="4" strokeLinecap="round" fill="none" />
        <rect x="136" y="58" width="8" height="8" fill={shade} />
      </g>
      {/* corpo com sombra em meia-lua */}
      <circle cx="100" cy="116" r="66" fill={shade} />
      <circle cx="95" cy="112" r="63" fill={body} />
      {/* mostrador */}
      <circle cx="100" cy="116" r="50" fill="#ffe6cf" stroke={rim} strokeWidth="3" />
      {ticks.map((t, i) => (
        <line key={i} {...t} stroke={rim} strokeWidth={i % 3 === 0 ? 3 : 1.6} strokeLinecap="round" />
      ))}
      <line x1="100" y1="116" x2="100" y2="84" stroke="#2b2421" strokeWidth="4.5" strokeLinecap="round" />
      <line x1="100" y1="116" x2="121" y2="128" stroke="#2b2421" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="100" cy="116" r="4.5" fill="#2b2421" />
      {/* brilho no vidro */}
      <path d="M66 104a36 36 0 0 1 30-28" stroke="#fff" strokeOpacity=".55" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M128 150a36 36 0 0 0 10-12" stroke="#fff" strokeOpacity=".35" strokeWidth="4" strokeLinecap="round" fill="none" />
    </svg>
  );
}
