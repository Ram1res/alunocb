/**
 * Estampa da marca: arcos concêntricos (as curvas do C e do B do monograma)
 * cortados por linhas verticais finas. Desenho próprio a partir do manual.
 * PROVISÓRIO: trocar pelo vetor oficial da estampa quando chegar.
 */
export function Estampa({ className, opacity = 0.32 }: { className?: string; opacity?: number }) {
  const radii = Array.from({ length: 11 }, (_, i) => 70 + i * 13);
  const lines = Array.from({ length: 18 }, (_, i) => 240 + i * 11);
  const arcs = (cx: number, cy: number, sweep: 0 | 1) =>
    radii.map((r) => <path key={`${cx}-${cy}-${r}`} d={`M${cx} ${cy - r}A${r} ${r} 0 0 ${sweep} ${cx} ${cy + r}`} />);
  return (
    <svg className={className} viewBox="0 0 800 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1" opacity={opacity}>
      <g>{arcs(240, 120, 0)}</g>
      <g>{arcs(380, 120, 1)}</g>
      <g>{arcs(420, 360, 0)}</g>
      <g>{arcs(560, 360, 1)}</g>
      <g>{lines.map((x) => <path key={x} d={`M${x} 0V230`} />)}</g>
      <g>{lines.map((x) => <path key={x} d={`M${x + 190} 250V480`} />)}</g>
      <path d="M0 240H800" />
    </svg>
  );
}
