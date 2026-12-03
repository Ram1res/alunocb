import type { Metadata } from "next";
import Link from "next/link";
import { ClassServices, DeadlineCard, FamilyDayCard, KeyDates, MyPackage, NextSteps, PendingCard } from "@/components/app/dashboard/Dashboard";
import d from "@/components/app/dashboard/dashboard.module.css";
import { NoticesChat } from "@/components/app/NoticesChat";
import { hasLogo, UniAccent, UniLogo } from "@/components/app/UniBrand";
import s from "@/components/app/app.module.css";
import c from "@/components/app/chat.module.css";
import { loadUniversity } from "@/lib/context";
import { data } from "@/lib/data";

export const metadata: Metadata = { title: "Painel" };

/** Nome e sobrenome (primeiro e último), lidos do cadastro: "Victor Ramires". */
function greetingName(name: string) {
  const parts = name.trim().split(/\s+/);
  return parts.length > 1 ? `${parts[0]} ${parts.at(-1)}` : (parts[0] ?? name);
}

/**
 * Painel do aluno. A composição sai dos dados: o que falta fazer, os serviços
 * que a turma tem, as datas e o Family Day mudam de uma universidade para outra
 * e de um aluno para outro (uma turma sem horários não mostra o Family Day; um
 * cadastro pendente começa pela confirmação; etc.).
 */
export default async function Painel({ params }: PageProps<"/u/[slug]">) {
  const { slug } = await params;
  const ctx = await loadUniversity(slug);
  if (!ctx.ok) return null; // o layout mostra "Sem acesso"
  const { student, university } = ctx;

  const [notices, readIds, booking, slots, packages, choice, surveys, responses] = await Promise.all([
    data.notices.listByUniversity(slug),
    data.notices.readIds(student.id),
    data.bookings.getActiveForStudent(student.id),
    data.bookings.listSlots(slug),
    data.packages.listByUniversity(slug),
    data.packages.choiceOf(student.id),
    data.surveys.listByUniversity(slug),
    data.surveys.responsesFor(student.id),
  ]);
  const base = `/u/${slug}`;
  const openSurveys = surveys.filter((sv) => !responses.some((r) => r.surveyId === sv.id));
  const unread = notices.filter((n) => !readIds.has(n.id)).length;
  const pending = student.status === "pending";
  const openSlots = slots.filter((x) => x.remaining > 0).length;
  const chosen = packages.find((p) => p.id === choice);
  // Destaque do topo: cadastro pendente > prazo de adesão (sem pacote escolhido) > Family Day.
  const feature = pending ? "pending" : !chosen && university.enrollmentDeadline && packages.length > 0 ? "deadline" : slots.length > 0 ? "fd" : null;

  return (
    <div className={s.page}>
      <header className={d.hello}>
        <p className={d.uniRow}>
          {hasLogo(slug) ? <UniLogo slug={slug} name={university.name} /> : <span className={d.uniName}>{university.name}</span>}
          <UniAccent slug={slug} />
          {student.course && (
            <>
              <span className={d.sep} aria-hidden="true" />
              <span>{student.course}</span>
            </>
          )}
        </p>
        <h1 className={d.title}>Olá, {greetingName(student.name)}</h1>
        {/* TODO(texto) */}
        <p className={d.intro}>As informações da sua formatura com a Casa Brasília, num só lugar.</p>
        <span className={d.status}>{pending ? "Cadastro aguardando confirmação" : "Cadastro confirmado"}</span>
      </header>

      <div className={d.layout}>
        <div className={d.main}>
          {/* O destaque muda com a situação do aluno */}
          {feature === "pending" && <PendingCard />}
          {feature === "deadline" && university.enrollmentDeadline && <DeadlineCard href={`${base}/pacotes`} deadline={university.enrollmentDeadline} packages={packages} />}
          {feature === "fd" && <FamilyDayCard href={`${base}/family-day`} booking={booking} slots={slots} canBook={!pending} />}
          <NextSteps
            base={base}
            packages={packages}
            choice={choice}
            deadline={university.enrollmentDeadline}
            booking={booking}
            openSlots={openSlots}
            canBook={!pending}
            openSurveys={openSurveys}
            unread={unread}
          />
          {feature !== "fd" && slots.length > 0 && <FamilyDayCard href={`${base}/family-day`} booking={booking} slots={slots} canBook={!pending} />}
          {chosen && <MyPackage href={`${base}/pacotes`} pkg={chosen} />}
          <ClassServices packages={packages} choice={choice} />
        </div>
        <aside className={d.side} aria-label="Datas e avisos">
          <KeyDates base={base} deadline={university.enrollmentDeadline} booking={booking} slots={slots} openSurveys={openSurveys} />
          <NoticesChat
            title="Avisos da turma"
            notices={notices.slice(0, 3)}
            readIds={readIds}
            hrefFor={(n) => `${base}/avisos#${n.id}`}
            footer={
              <Link href={`${base}/avisos`} className={c.open}>
                Ver todos os avisos
              </Link>
            }
          />
        </aside>
      </div>
    </div>
  );
}
