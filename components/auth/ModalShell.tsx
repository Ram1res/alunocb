"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import s from "./modal.module.css";

/**
 * Janela por cima da página (cantos arredondados, um pouco menor que a tela).
 * Cada janela tem a sua cor: cadastro em verde, entrar em terracota (lado da
 * marca, título e botão principal).
 * Fecha com Esc, com o botão "Fechar" ou clicando fora; fechar = voltar no
 * histórico, então o botão "voltar" do navegador também fecha. Enquanto está
 * aberta, a página de trás não rola e o foco fica dentro da janela.
 */
export function ModalShell({ title, aside, tone, children }: { title: string; aside: ReactNode; tone: "verde" | "terracota"; children: ReactNode }) {
  const router = useRouter();
  const panel = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    heading.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        router.back();
        return;
      }
      if (e.key !== "Tab" || !panel.current) return;
      // Mantém o foco dentro da janela.
      const items = [...panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])')];
      if (items.length === 0) return;
      const first = items[0]!;
      const last = items.at(-1)!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      html.style.overflow = prevOverflow;
      before?.focus?.({ preventScroll: true });
    };
  }, [router]);

  return (
    // data-lenis-prevent: a rolagem suave da página não captura a rolagem da janela.
    <div className={s.overlay} data-lenis-prevent onMouseDown={(e) => e.target === e.currentTarget && router.back()}>
      <div ref={panel} className={s.panel} data-tone={tone} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <aside className={s.aside}>
          <span className={s.grid} aria-hidden="true" />
          <span className={s.brand}>
            <Logo variant="mark" width={44} label={null} />
            <span>Área do Aluno</span>
          </span>
          <div className={s.asideText}>{aside}</div>
        </aside>
        <div className={s.body}>
          <button type="button" className={s.close} onClick={() => router.back()}>
            Fechar
          </button>
          <h1 id="modal-title" ref={heading} tabIndex={-1} className={s.title}>
            {title}
          </h1>
          {children}
        </div>
      </div>
    </div>
  );
}
