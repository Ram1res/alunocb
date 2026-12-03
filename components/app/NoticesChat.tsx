import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { formatDateTime } from "@/lib/format";
import type { Notice } from "@/lib/types";
import s from "./chat.module.css";

/**
 * Resumo dos avisos no painel, como o cartão de conversa dos vídeos da Casa
 * Brasília: uma janela terracota em que a CB "fala" com o aluno, um balão por
 * aviso (os novos preenchidos, os lidos vazados). A lista completa fica em /avisos.
 */
export function NoticesChat({ title, notices, readIds, hrefFor, footer }: { title: string; notices: Notice[]; readIds: Set<string>; hrefFor: (n: Notice) => string; footer?: ReactNode }) {
  return (
    <section className={s.window} data-palette="terracota" aria-label={title}>
      <span className={s.dots} aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      {notices.length === 0 ? (
        <p className={s.empty}>Nenhum aviso publicado ainda.</p>
      ) : (
        <ul className={s.thread}>
          {notices.map((n) => {
            const unread = !readIds.has(n.id);
            return (
              <li key={n.id} className={s.message}>
                <span className={s.avatar} aria-hidden="true">
                  <Logo variant="mark" width={20} label={null} />
                </span>
                <div className={s.bubble} data-palette="pessego" data-unread={unread || undefined}>
                  <p className={s.meta}>
                    {n.pinned && <span className={s.flag}>Fixado</span>}
                    {unread && <span className={`${s.flag} ${s.flagSolid}`}>Novo</span>}
                    <span>{formatDateTime(n.publishedAt)}</span>
                  </p>
                  <h3 className={s.title}>
                    <Link href={hrefFor(n)}>{n.title}</Link>
                  </h3>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {footer && <div className={s.foot}>{footer}</div>}
    </section>
  );
}
