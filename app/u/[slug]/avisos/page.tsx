import type { Metadata } from "next";
import a from "@/components/app/app.module.css";
import { MarkAllNoticesRead, MarkNoticeRead } from "@/components/app/NoticeActions";
import s from "@/components/app/pages.module.css";
import { loadUniversity } from "@/lib/context";
import { data } from "@/lib/data";
import { formatDateTime, plural } from "@/lib/format";

export const metadata: Metadata = { title: "Avisos" };

/** Avisos da turma: uma lista de leitura, do mais novo para o mais antigo, fixados primeiro. */
export default async function Avisos({ params }: PageProps<"/u/[slug]/avisos">) {
  const { slug } = await params;
  const ctx = await loadUniversity(slug);
  if (!ctx.ok) return null;
  const [notices, readIds] = await Promise.all([data.notices.listByUniversity(slug), data.notices.readIds(ctx.student.id)]);
  const unread = notices.filter((n) => !readIds.has(n.id)).length;
  const ordered = [...notices].sort((x, y) => Number(y.pinned) - Number(x.pinned) || y.publishedAt.localeCompare(x.publishedAt));

  return (
    <div className={a.page}>
      <header className={s.headRow}>
        <div className={a.pageHead}>
          <h1 className={a.h1}>Avisos</h1>
          <p className={a.lead}>{unread ? plural(unread, "aviso não lido", "avisos não lidos") : "Você leu todos os avisos."}</p>
        </div>
        {unread > 0 && <MarkAllNoticesRead slug={slug} />}
      </header>

      {ordered.length === 0 ? (
        <p className={a.empty}>Nenhum aviso publicado ainda.</p>
      ) : (
        <ul className={s.notices}>
          {ordered.map((n) => {
            const isUnread = !readIds.has(n.id);
            return (
              <li key={n.id} id={n.id} className={s.notice} data-unread={isUnread || undefined}>
                <p className={s.noticeMeta}>
                  <span>{formatDateTime(n.publishedAt)}</span>
                  {n.pinned && <span className={s.flag}>Fixado</span>}
                  {isUnread && <span className={`${s.flag} ${s.flagNew}`}>Novo</span>}
                </p>
                <div className={s.noticeBodyWrap}>
                  <h2 className={s.noticeTitle}>{n.title}</h2>
                  <p className={s.noticeBody}>{n.body}</p>
                  {isUnread && <MarkNoticeRead slug={slug} noticeId={n.id} title={n.title} />}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
