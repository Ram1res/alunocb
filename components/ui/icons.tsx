/**
 * Ícones de linha desenhados no estilo do manual da Casa Brasília:
 * traço fino, linhas que não fecham por completo, perspectiva leve.
 * PROVISÓRIO: os quatro ícones da marca (capelo, alianças, taça, caneta) foram
 * redesenhados a partir do manual. Trocar pelos vetores oficiais quando chegarem.
 */
import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number; title?: string };

function Svg({ size = 48, title, children, ...rest }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      {...rest}
    >
      {title && <title>{title}</title>}
      {children}
    </svg>
  );
}

/* ---- Ícones da marca ---- */

export function IconCapelo(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M5 17.5 25.5 9.5 43 15.5 23 23.5 6.5 18.2" />
      <path d="M13.5 20.6V30c5.8 3.4 13.8 3.4 19.5 0v-9.6" />
      <path d="M24 16.2 9.5 19.6v9.2" />
      <path d="m8 32.6 1.5-3.6 1.6 3.6Z" />
    </Svg>
  );
}

export function IconAliancas(p: IconProps) {
  return (
    <Svg {...p}>
      <ellipse cx="19" cy="27" rx="13" ry="6.2" transform="rotate(-14 19 27)" />
      <ellipse cx="19.3" cy="26.2" rx="11.2" ry="4.6" transform="rotate(-14 19.3 26.2)" />
      <path d="M22.5 21.6c3.6-3.3 10.4-4.8 15.3-3.1 4.6 1.6 4.4 5.6-.4 8.7-3 2-7.3 3.2-11.3 3.4" />
      <path d="M24.8 22.7c3.4-2.4 8.8-3.4 12.3-2.1 3.3 1.2 3 4-.6 6.4" />
    </Svg>
  );
}

export function IconTaca(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M9 9.5h30L24.2 26.5 10.6 11" />
      <path d="M24.2 26.5v13.8" />
      <path d="M17.5 40.3h12" />
    </Svg>
  );
}

export function IconCaneta(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M31.5 6.5H13v35h21V9.2" />
      <path d="M29.5 14.5c0-1.6 2.6-1.6 2.6 0v17.2l-1.3 4-1.3-4Z" />
      <path d="M30.8 18v11" />
    </Svg>
  );
}

/* ---- Ícones de serviço no mesmo traço ---- */

/** Family Day: moldura de foto com duas pessoas. */
export function IconFamilyDay(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M8 10h32v28H9.5" />
      <circle cx="19" cy="21" r="3.6" />
      <circle cx="30" cy="22.5" r="3" />
      <path d="M12.5 36c.8-5.2 3.4-8 6.5-8s5.7 2.8 6.5 8" />
      <path d="M25.3 33c.9-3 2.6-4.6 4.7-4.6 2.4 0 4.3 2.4 5 7" />
    </Svg>
  );
}

export function IconFotografia(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M6 16h9l3-4.5h12L33 16h9v21H7.5" />
      <circle cx="24" cy="26" r="6.8" />
      <path d="M36.5 20.5h1.8" />
    </Svg>
  );
}

export function IconAlbum(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M24 13c-4.4-3-11.2-3.6-17-2v26c5.8-1.6 12.6-1 17 2 4.4-3 11.2-3.6 17-2V11c-5.8-1.6-12.6-1-17 2Z" />
      <path d="M24 13v26" />
      <path d="M11 17c3.3-.6 6.7-.3 9 1" />
    </Svg>
  );
}

/** Área VIP: postes com cordão. */
export function IconAreaVip(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M9 14v26M39 14v26" />
      <path d="M6 40h6M36 40h6" />
      <path d="M9 18c5 8 25 8 30 0" />
      <circle cx="9" cy="12" r="1.6" />
      <circle cx="39" cy="12" r="1.6" />
    </Svg>
  );
}

/** Formatura: canudo de diploma com laço. */
export function IconFormatura(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M8 30 36 14.5" />
      <path d="M11 35.5 39 20" />
      <ellipse cx="37.6" cy="17.3" rx="1.6" ry="3.2" transform="rotate(-29 37.6 17.3)" />
      <path d="M22.5 22.5c-1.4 3.6-1.2 7 .6 9.6M25 21.1c2.4 1.6 3.6 4.6 3.2 8.2" />
    </Svg>
  );
}

/** Embaixadores: roseta com duas fitas. */
export function IconEmbaixadores(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="24" cy="18" r="9.5" />
      <circle cx="24" cy="18" r="5" />
      <path d="M18.2 25.6 14 40l5.2-2.6L22 42l2.2-14.4" />
      <path d="M29.8 25.6 34 40l-5.2-2.6L26 42l-2.2-14.4" />
    </Svg>
  );
}

/* ---- Interface ---- */

export function IconSino(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M14 32V22a10 10 0 0 1 20 0v10l3 3.5H11.5" />
      <path d="M20.5 39.5a3.6 3.6 0 0 0 7 0" />
    </Svg>
  );
}

export function IconSeta(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M8 24h31" />
      <path d="m30 15 9.5 9-9.5 9" />
    </Svg>
  );
}

export function IconCheck(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="m10 25 9 8.5L38.5 14" />
    </Svg>
  );
}

export function IconFechar(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M13 13 35 35M35 13 13 35" />
    </Svg>
  );
}

export function IconCalendario(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M8 12h32v28H9.5" />
      <path d="M8 19.5h32" />
      <path d="M16 8v7M32 8v7" />
    </Svg>
  );
}

export function IconRelogio(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M38.5 24A14.5 14.5 0 1 1 24 9.5" />
      <path d="M24 16v8.5l5.5 3.5" />
    </Svg>
  );
}

export function IconFixado(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M18 8h12M20 8v10l-5 7h18l-5-7V8" />
      <path d="M24 25v15" />
    </Svg>
  );
}

export function IconMenu(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M9 19h30M14 29h25" />
    </Svg>
  );
}

export const serviceIcons = {
  "family-day": IconFamilyDay,
  fotografia: IconFotografia,
  album: IconAlbum,
  "area-vip": IconAreaVip,
  baile: IconTaca,
  colacao: IconCapelo,
  formatura: IconFormatura,
} as const;
