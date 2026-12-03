"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { markNotificationsReadAction } from "@/app/actions/student";
import { IconSino } from "@/components/ui/icons";
import type { Notification } from "@/lib/types";
import s from "./app.module.css";

/** Sino de notificações (só interface nesta etapa, com a lista simulada). */
export function NotificationBell({ slug, items, labels }: { slug: string; items: Notification[]; labels: Record<string, string> }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const unread = items.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onClick);
    };
  }, [open]);

  return (
    <div className={s.bell} ref={root}>
      <button
        ref={button}
        type="button"
        className={s.iconButton}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={unread ? `Notificações, ${unread} não lidas` : "Notificações"}
        onClick={() => setOpen((v) => !v)}
      >
        <IconSino size={28} />
        {unread > 0 && <span className={s.dot} aria-hidden="true" />}
      </button>
      <div id={panelId} className={s.bellPanel} hidden={!open}>
        <div className={s.bellHead}>
          <p className={s.bellTitle}>Notificações</p>
          {unread > 0 && (
            <button type="button" className={s.textButton} disabled={pending} onClick={() => start(() => markNotificationsReadAction(slug))}>
              Marcar todas como lidas
            </button>
          )}
        </div>
        {items.length === 0 ? (
          <p className={s.bellEmpty}>Nenhuma notificação por enquanto.</p>
        ) : (
          <ul className={s.bellList}>
            {items.map((n) => (
              <li key={n.id} data-unread={!n.read || undefined}>
                <Link href={n.href ? `/u/${slug}/${n.href}` : `/u/${slug}`} onClick={() => setOpen(false)}>
                  <span>{n.title}</span>
                  <span className={s.bellDate}>{labels[n.id]}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
