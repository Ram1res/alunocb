import { signOutAction } from "@/app/actions/auth";
import { data } from "@/lib/data";
import { formatDateTime } from "@/lib/format";
import type { Student, University } from "@/lib/types";
import { AppNav } from "./AppNav";
import { NotificationBell } from "./NotificationBell";
import s from "./app.module.css";

/** Cabeçalho da área logada: o retângulo de cantos arredondados do site da Casa Brasília. */
export async function AppHeader({ student, university }: { student: Student; university: University }) {
  const [notifications, notices, readIds, surveys, responses] = await Promise.all([
    data.notifications.listForStudent(student.id),
    data.notices.listByUniversity(university.slug),
    data.notices.readIds(student.id),
    data.surveys.listByUniversity(university.slug),
    data.surveys.responsesFor(student.id),
  ]);
  const unreadNotices = notices.filter((n) => !readIds.has(n.id)).length;
  const openSurveys = surveys.filter((sv) => !responses.some((r) => r.surveyId === sv.id)).length;
  const labels = Object.fromEntries(notifications.map((n) => [n.id, formatDateTime(n.createdAt)]));

  return (
    <AppNav
      slug={university.slug}
      uniName={university.name}
      uniShort={university.shortName}
      counts={{ avisos: unreadNotices, pesquisas: openSurveys }}
      bell={<NotificationBell slug={university.slug} items={notifications} labels={labels} />}
      signOut={
        <form action={signOutAction}>
          <button type="submit" className={s.signOut}>Sair</button>
        </form>
      }
    />
  );
}
