import type { CSSProperties } from "react";
import s from "./uni.module.css";

/**
 * Toques da universidade dentro de um produto da Casa Brasília: o logo oficial
 * (arquivos em public/universidades, os mesmos do site principal), pequeno, e
 * um elemento mínimo tirado do logo. A Thomas Jefferson ainda não tem logo no
 * projeto: aparece só o nome.
 */
const LOGOS: Record<string, { src: string; ratio: number }> = {
  ceub: { src: "/universidades/ceub.svg", ratio: 1352 / 747 },
  idp: { src: "/universidades/idp.svg", ratio: 935 / 899 },
  estacio: { src: "/universidades/estacio.svg", ratio: 759 / 610 },
};

export const hasLogo = (slug: string) => slug in LOGOS;

/** Logo colorido, pequeno (para fundo claro). Sem logo, não desenha nada. */
export function UniLogo({ slug, name, height = 28, className }: { slug: string; name: string; height?: number; className?: string }) {
  const logo = LOGOS[slug];
  if (!logo) return null;
  return <img className={className} src={logo.src} alt={`Logo ${name}`} height={height} width={Math.round(height * logo.ratio)} />;
}

/** Logo em uma cor só (a do texto), para o menu. Sem logo, o nome curto. */
export function UniMark({ slug, name, height = 20 }: { slug: string; name: string; height?: number }) {
  const logo = LOGOS[slug];
  if (!logo) return <span className={s.markText}>{name}</span>;
  return (
    <span
      className={s.mark}
      role="img"
      aria-label={name}
      style={{ "--logo": `url(${logo.src})`, height, width: Math.round(height * logo.ratio) } as CSSProperties}
    />
  );
}

/** Elemento mínimo do logo, na cor da universidade (--u): só um lembrete visual. */
export function UniAccent({ slug }: { slug: string }) {
  const kind = slug === "ceub" ? s.bar : slug === "estacio" ? s.diamond : slug === "idp" ? s.dash : s.dot;
  return <span className={`${s.accent} ${kind}`} aria-hidden="true" />;
}
