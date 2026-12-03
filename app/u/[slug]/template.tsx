/**
 * Transição discreta entre as telas da área logada: o conteúdo entra com um
 * esmaecer curto. É só CSS, não atrasa a navegação nem bloqueia cliques, e
 * some com prefers-reduced-motion (regra global em globals.css).
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
