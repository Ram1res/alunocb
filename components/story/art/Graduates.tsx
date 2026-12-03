/**
 * Casal de formandos em vetor chato, desenho original (não copia o vídeo):
 * formas simples, cores da marca, sem contorno e sem rosto detalhado.
 * Duas roupas: "beca" (com capelo, diploma e certificado) e "formal"
 * (terno e vestido). Cada roupa tem duas poses (a e b), que alternam para
 * dar a ideia de dança.
 */
const SKIN = "#e9b48f";
const SKIN2 = "#c98d68";
const DARK = "#231c1a";
const SUIT = "#2b2421";
const HAIR = "#3b2420";
const HAIR2 = "#5a3524";
const TERRA = "#a44728";
const VINHO = "#631c21";
const PAPER = "#fff6ee";
const TASSEL = "#e8832a";

function Arm({ d, color, w = 20, hand }: { d: string; color: string; w?: number; hand: [number, number] }) {
  return (
    <g>
      <path d={d} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none" />
      <circle cx={hand[0]} cy={hand[1]} r={8.5} fill={SKIN} />
    </g>
  );
}

function Cap({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x - 18} ${y + 2}h36l-2 14q-16 6-32 0Z`} fill={DARK} />
      <path d={`M${x - 36} ${y}L${x} ${y - 14}L${x + 36} ${y}L${x} ${y + 14}Z`} fill={SUIT} />
      <path d={`M${x + 32} ${y}l4 24`} stroke={TASSEL} strokeWidth="3" strokeLinecap="round" />
      <rect x={x + 32} y={y + 22} width="7" height="10" rx="2" fill={TASSEL} />
    </g>
  );
}

function Him({ formal, pose }: { formal: boolean; pose: "a" | "b" }) {
  const sleeve = formal ? SUIT : DARK;
  const armL = pose === "a" ? { d: "M110 138Q86 112 92 72", hand: [92, 66] as [number, number] } : { d: "M110 138Q80 142 78 106", hand: [78, 100] as [number, number] };
  const armR = formal
    ? pose === "a"
      ? { d: "M170 138Q198 150 214 140", hand: [218, 140] as [number, number] }
      : { d: "M170 138Q196 128 212 120", hand: [216, 118] as [number, number] }
    : pose === "a"
      ? { d: "M170 138Q196 114 204 84", hand: [205, 78] as [number, number] }
      : { d: "M170 138Q202 130 212 104", hand: [214, 98] as [number, number] };
  return (
    <g>
      {/* pernas e sapatos */}
      <rect x="116" y={formal ? 262 : 296} width="20" height={formal ? 112 : 78} rx="8" fill={formal ? "#3a302c" : TERRA} />
      <rect x="144" y={formal ? 262 : 296} width="20" height={formal ? 112 : 78} rx="8" fill={formal ? "#3a302c" : TERRA} />
      <ellipse cx="122" cy="378" rx="17" ry="8" fill={DARK} />
      <ellipse cx="160" cy="378" rx="17" ry="8" fill={DARK} />
      {/* corpo */}
      {formal ? (
        <>
          <path d="M104 128Q140 118 176 128L184 266Q140 274 96 266Z" fill={SUIT} />
          <path d="M127 128L140 160L153 128Z" fill={PAPER} />
          <path d="M138 134h4l2 22-4 6-4-6Z" fill={VINHO} />
        </>
      ) : (
        <>
          <path d="M104 128Q140 118 176 128L196 300Q140 312 84 300Z" fill={DARK} />
          <path d="M124 128L140 162L156 128h-7l-9 20-9-20Z" fill={TERRA} />
        </>
      )}
      <Arm {...armL} color={sleeve} />
      <Arm {...armR} color={sleeve} />
      {/* diploma (só de beca) */}
      {!formal && <g transform={`rotate(-24 ${armL.hand[0]} ${armL.hand[1]})`}>
        <rect x={armL.hand[0] - 26} y={armL.hand[1] - 12} width="52" height="12" rx="6" fill={PAPER} />
        <rect x={armL.hand[0] - 4} y={armL.hand[1] - 13} width="8" height="14" fill={VINHO} />
      </g>}
      {/* cabeça */}
      <rect x="132" y="112" width="16" height="14" fill={SKIN2} />
      <circle cx="140" cy="98" r="23" fill={SKIN} />
      <path d="M117 96q2-26 24-26q22 0 23 22q-10-9-25-8q-13 2-22 12Z" fill={HAIR} />
      {!formal && <Cap x={140} y={74} />}
    </g>
  );
}

function Her({ formal, pose }: { formal: boolean; pose: "a" | "b" }) {
  const sleeve = formal ? SKIN : DARK;
  const w = formal ? 12 : 20;
  const armL = formal
    ? pose === "a"
      ? { d: "M238 140Q226 146 222 140", hand: [218, 140] as [number, number] }
      : { d: "M238 140Q228 128 220 120", hand: [216, 118] as [number, number] }
    : pose === "a"
      ? { d: "M238 140Q222 112 216 86", hand: [215, 80] as [number, number] }
      : { d: "M238 140Q216 122 206 102", hand: [204, 96] as [number, number] };
  const armR = pose === "a" ? { d: "M286 140Q302 170 286 186", hand: [284, 188] as [number, number] } : { d: "M286 140Q312 150 314 124", hand: [314, 118] as [number, number] };
  return (
    <g>
      {/* pernas */}
      <rect x="248" y="280" width="13" height="92" rx="6" fill={SKIN} />
      <rect x="267" y="280" width="13" height="92" rx="6" fill={SKIN} />
      <path d="M244 370h20l2 8h-24Z" fill={DARK} />
      <path d="M264 370h20l2 8h-24Z" fill={DARK} />
      {/* cabelo atrás */}
      <path d="M236 100q0-32 26-32q28 0 28 32l4 46q-12 6-16-4l-2-30q-14-6-28 0l-2 30q-6 8-14 2Z" fill={HAIR2} />
      {/* corpo */}
      {formal ? (
        <path d="M238 132Q262 124 286 132L310 300Q262 314 214 300Z" fill={TERRA} />
      ) : (
        <>
          <path d="M232 132Q262 124 292 132L306 288Q262 300 218 288Z" fill={DARK} />
          <path d="M248 130L262 158L276 130h-7l-7 14-7-14Z" fill={TERRA} />
        </>
      )}
      <Arm {...armL} color={sleeve} w={w} />
      <Arm {...armR} color={sleeve} w={w} />
      {/* certificado com selo (só de beca) */}
      {!formal && <g>
        <rect x={armR.hand[0] - 18} y={armR.hand[1] - 30} width="34" height="26" rx="2" fill={PAPER} transform={`rotate(-8 ${armR.hand[0]} ${armR.hand[1]})`} />
        <circle cx={armR.hand[0] - 4} cy={armR.hand[1] - 14} r="6" fill={TERRA} />
      </g>}
      {/* cabeça */}
      <rect x="255" y="116" width="14" height="14" fill={SKIN2} />
      <circle cx="262" cy="104" r="21" fill={SKIN} />
      <path d="M241 102q2-24 22-24q20 0 22 22q-14-10-44 2Z" fill={HAIR2} />
      {!formal && <Cap x={262} y={80} />}
    </g>
  );
}

export function Graduates({ variant, className, poseClass }: { variant: "beca" | "formal"; className?: string; poseClass?: { a?: string; b?: string } }) {
  const formal = variant === "formal";
  return (
    <svg className={className} viewBox="60 40 280 350" aria-hidden="true" focusable="false">
      <g className={poseClass?.a}>
        <Him formal={formal} pose="a" />
        <Her formal={formal} pose="a" />
      </g>
      <g className={poseClass?.b}>
        <Him formal={formal} pose="b" />
        <Her formal={formal} pose="b" />
      </g>
    </svg>
  );
}
