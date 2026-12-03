"use client";

import { useTransition } from "react";
import { markAllNoticesReadAction, markNoticeReadAction } from "@/app/actions/student";
import { Button } from "@/components/ui/Button";

export function MarkNoticeRead({ slug, noticeId, title }: { slug: string; noticeId: string; title: string }) {
  const [pending, start] = useTransition();
  return (
    <Button variant="ghost" small disabled={pending} aria-label={`Marcar como lido: ${title}`} onClick={() => start(() => markNoticeReadAction(slug, noticeId))}>
      Marcar como lido
    </Button>
  );
}

export function MarkAllNoticesRead({ slug }: { slug: string }) {
  const [pending, start] = useTransition();
  return (
    <Button variant="secondary" small disabled={pending} onClick={() => start(() => markAllNoticesReadAction(slug))}>
      {pending ? "Salvando…" : "Marcar todos como lidos"}
    </Button>
  );
}
