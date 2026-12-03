"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { UniMark } from "./UniBrand";
import s from "./app.module.css";

type Counts = { avisos: number; pesquisas: number };

/**
 * Menu em pílula, invertido em relação à página (fundo na cor do texto).
 * No computador os links ficam dentro dele; em telas menores, um botão abre
 * a lista em tela cheia, com contadores.
 */
export function AppNav({ slug, uniName, uniShort, counts, bell, signOut }: { slug: string; uniName: string; uniShort: string; counts: Counts; bell: ReactNode; signOut: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const base = `/u/${slug}`;
  const items = [
    { href: base, label: "Painel" },
    { href: `${base}/family-day`, label: "Family Day" },
    { href: `${base}/pacotes`, label: "Pacotes" },
    { href: `${base}/avisos`, label: "Avisos", count: counts.avisos, countLabel: "não lidos" },
    { href: `${base}/pesquisas`, label: "Pesquisas", count: counts.pesquisas, countLabel: "para responder" },
    { href: `${base}/perfil`, label: "Perfil" },
  ];
  const isCurrent = (href: string) => (href === base ? pathname === base : pathname.startsWith(href));

  // Fecha ao navegar e com Esc.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const Count = ({ n, label }: { n?: number; label?: string }) =>
    n ? (
      <span className={s.count}>
        {n}
        <span className="sr-only"> {label}</span>
      </span>
    ) : null;

  return (
    <header className={s.pill}>
      <Link href={base} className={s.brand} aria-label={`Painel da ${uniName}`}>
        <Logo variant="mark" width={34} label={null} />
        <span className={s.uni}>
          <UniMark slug={slug} name={uniShort} />
        </span>
      </Link>

      <nav className={s.links} aria-label="Área do aluno">
        <ul>
          {items.map((it) => (
            <li key={it.href}>
              <Link href={it.href} aria-current={isCurrent(it.href) ? "page" : undefined}>
                {it.label}
                <Count n={it.count} label={it.countLabel} />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className={s.actions}>
        {bell}
        <span className={s.signOutWide}>{signOut}</span>
        <button ref={button} type="button" className={s.menuButton} aria-expanded={open} aria-controls={menuId} onClick={() => setOpen((v) => !v)}>
          <span className="sr-only">{open ? "Fechar menu" : "Abrir menu"}</span>
          <span aria-hidden="true" className={s.burger} data-open={open || undefined}>
            <i />
            <i />
          </span>
        </button>
      </div>

      <nav id={menuId} className={s.menu} hidden={!open} aria-label="Área do aluno (menu)">
        <ul>
          {items.map((it) => (
            <li key={it.href}>
              <Link href={it.href} aria-current={isCurrent(it.href) ? "page" : undefined}>
                {it.label}
                <Count n={it.count} label={it.countLabel} />
              </Link>
            </li>
          ))}
        </ul>
        <div className={s.menuFoot}>{signOut}</div>
      </nav>
    </header>
  );
}
