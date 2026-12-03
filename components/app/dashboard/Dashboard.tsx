import Link from "next/link";
import { DateTile } from "@/components/ui/DateTile";
import { IconCheck, serviceIcons } from "@/components/ui/icons";
import type { SlotWithAvailability } from "@/lib/data/repositories";
import { formatDate, formatDateLong, formatWeekday, plural } from "@/lib/format";
import { SERVICE_ORDER, SERVICES } from "@/lib/services";
import type { Booking, Notice, Package, Slot, Survey } from "@/lib/types";
import s from "./dashboard.module.css";

/*
 * Peças do painel. Tudo é montado a partir dos dados do aluno e da universidade:
 * o que falta fazer, os serviços previstos para a turma, as datas e o Family
 * Day mudam de uma turma para outra e de um aluno para outro.
 */

/* ---------- Para fazer agora ---------- */

type Step = { done: boolean; title: string; detail?: string; href?: string; cta?: string };

export function NextSteps({
  base,
  packages,
  choice,
  deadline,
  booking,
  openSlots,
  canBook,
  openSurveys,
  unread,
}: {
  base: string;
  packages: Package[];
  choice: string | null;
  deadline: string | null;
  booking: (Booking & { slot: Slot }) | null;
  openSlots: number;
  canBook: boolean;
  openSurveys: Survey[];
  unread: number;
}) {
  const chosen = packages.find((p) => p.id === choice);
  const steps: Step[] = [];
  if (packages.length > 0)
    steps.push(
      chosen
        ? { done: true, title: `Pacote escolhido: ${chosen.name}`, detail: "A equipe entra em contato para finalizar a adesão.", href: `${base}/pacotes`, cta: "Ver pacote" }
        : { done: false, title: "Escolher o seu pacote", detail: deadline ? `A adesão vai até ${formatDate(deadline)}.` : `${plural(packages.length, "pacote disponível", "pacotes disponíveis")} para a sua turma.`, href: `${base}/pacotes`, cta: "Comparar pacotes" },
    );
  if (booking) steps.push({ done: true, title: "Family Day reservado", detail: `${formatDateLong(booking.slot.date)}, às ${booking.slot.time}.`, href: `${base}/family-day`, cta: "Remarcar" });
  else if (canBook && openSlots > 0) steps.push({ done: false, title: "Reservar o Family Day", detail: `${plural(openSlots, "horário com vagas", "horários com vagas")}.`, href: `${base}/family-day`, cta: "Escolher horário" });
  for (const sv of openSurveys) steps.push({ done: false, title: `Responder: ${sv.title}`, detail: sv.closesAt ? `Até ${formatDate(sv.closesAt)}.` : undefined, href: `${base}/pesquisas`, cta: "Responder" });
  if (unread > 0) steps.push({ done: false, title: plural(unread, "aviso novo", "avisos novos"), detail: "Prazos, horários e recados da equipe.", href: `${base}/avisos`, cta: "Ler" });

  const todo = steps.filter((x) => !x.done);
  const ordered = [...todo, ...steps.filter((x) => x.done)];

  return (
    <section className={s.block} aria-labelledby="fazer">
      <div className={s.head}>
        <h2 id="fazer" className={s.h2}>Para fazer agora</h2>
        <span className={s.count}>{todo.length === 0 ? "Tudo em dia" : plural(todo.length, "pendência", "pendências")}</span>
      </div>
      <ol className={s.steps}>
        {ordered.map((st, i) => (
          <li key={st.title} className={s.step} data-done={st.done || undefined} data-first={i === 0 && !st.done ? "" : undefined}>
            <span className={s.stepMark} aria-hidden="true">
              {st.done ? <IconCheck size={16} /> : i + 1}
            </span>
            <div className={s.stepText}>
              <p className={s.stepTitle}>
                {st.done && <span className="sr-only">Feito: </span>}
                {st.title}
              </p>
              {st.detail && <p className={s.stepDetail}>{st.detail}</p>}
            </div>
            {st.href && (
              <Link href={st.href} className={s.stepLink}>
                {st.cta}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------- Destaque do topo: o que mais importa para este aluno agora ---------- */

const DAY = 24 * 60 * 60 * 1000;
function daysUntil(date: string) {
  return Math.ceil((new Date(`${date}T23:59:59-03:00`).getTime() - Date.now()) / DAY);
}

export function PendingCard() {
  return (
    <section className={s.feature} data-palette="marfim" aria-labelledby="pendente">
      <h2 id="pendente" className={s.featureTitle}>Seu cadastro está em análise</h2>
      <p className={s.featureText}>
        O seu e-mail ou matrícula não estava na lista da turma, então a equipe da Casa Brasília vai conferir e confirmar. Enquanto isso, você já pode ver os pacotes e os avisos. A reserva do Family Day libera depois da confirmação.
      </p>
    </section>
  );
}

export function DeadlineCard({ href, deadline, packages }: { href: string; deadline: string; packages: Package[] }) {
  const left = daysUntil(deadline);
  return (
    <section className={s.feature} data-palette="pessego" aria-labelledby="adesao">
      <div className={s.featureRow}>
        <DateTile date={deadline} label="Até" />
        <div className={s.featureText}>
          <h2 id="adesao" className={s.featureTitle}>Adesão aos pacotes</h2>
          <p>
            {left > 1 ? `Faltam ${left} dias para escolher o pacote da sua turma.` : left === 1 ? "Falta 1 dia para escolher o pacote da sua turma." : "O prazo de adesão terminou."}{" "}
            {packages.length > 1 ? `São ${packages.length} opções: ${packages.map((p) => p.name.replace(" (exemplo)", "")).join(", ")}.` : packages[0] ? `Opção da turma: ${packages[0].name.replace(" (exemplo)", "")}.` : ""}
          </p>
          <Link href={href} className={s.featureLink}>
            Comparar pacotes
          </Link>
        </div>
      </div>
    </section>
  );
}

export function MyPackage({ href, pkg }: { href: string; pkg: Package }) {
  return (
    <section className={s.block} aria-labelledby="meu-pacote">
      <div className={s.head}>
        <h2 id="meu-pacote" className={s.h2}>Seu pacote</h2>
        <Link href={href} className={s.headLink}>
          Ver detalhes
        </Link>
      </div>
      <div className={s.myPkg}>
        <p className={s.myPkgName}>{pkg.name}</p>
        <ul className={s.chips}>
          {SERVICE_ORDER.filter((id) => pkg.services.includes(id)).map((id) => (
            <li key={id}>{SERVICES[id].name}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Family Day (só quando a turma tem horários) ---------- */

export function FamilyDayCard({ href, booking, slots, canBook }: { href: string; booking: (Booking & { slot: Slot }) | null; slots: SlotWithAvailability[]; canBook: boolean }) {
  const open = slots.filter((x) => x.remaining > 0);
  const days = [...new Set(slots.map((x) => x.date))].sort();
  return (
    <section className={s.fd} data-palette="terracota" aria-labelledby="fd">
      <div className={s.fdText}>
        <h2 id="fd" className={s.fdTitle}>Family Day</h2>
        <p className={s.fdLead}>{booking ? "Sua reserva está confirmada." : "O dia em que a sua família faz fotos com você."}</p>
        {booking ? (
          <p className={s.fdWhen}>
            <span className="serif">{formatWeekday(booking.slot.date)}</span>, às {booking.slot.time}
          </p>
        ) : (
          <p className={s.fdSmall}>{open.length ? plural(open.length, "horário com vagas", "horários com vagas") : "Horários esgotados."}</p>
        )}
        <Link href={href} className={s.fdLink}>
          {booking ? "Remarcar ou cancelar" : canBook ? "Reservar horário" : "Como funciona"}
        </Link>
      </div>
      <ul className={s.fdDays} aria-label="Datas do Family Day">
        {(booking ? [booking.slot.date] : days.slice(0, 3)).map((d) => (
          <li key={d}>
            <DateTile date={d} label={formatWeekday(d).slice(0, 3)} size="sm" />
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- O que está previsto para a turma ---------- */

export function ClassServices({ packages, choice }: { packages: Package[]; choice: string | null }) {
  const chosen = packages.find((p) => p.id === choice);
  const offered = SERVICE_ORDER.filter((id) => packages.some((p) => p.services.includes(id)));
  if (offered.length === 0) return null;
  return (
    <section className={s.block} aria-labelledby="servicos">
      <div className={s.head}>
        <h2 id="servicos" className={s.h2}>O que está previsto para a sua turma</h2>
        {chosen && <span className={s.count}>Seu pacote: {chosen.name}</span>}
      </div>
      <ul className={s.services}>
        {offered.map((id) => {
          const Icon = serviceIcons[id];
          const inMine = chosen?.services.includes(id);
          const inCount = packages.filter((p) => p.services.includes(id)).length;
          return (
            <li key={id} className={s.service}>
              <Icon size={30} className={s.serviceIcon} />
              <div>
                <p className={s.serviceName}>{SERVICES[id].name}</p>
                <p className={s.serviceLine}>{SERVICES[id].summary}</p>
              </div>
              <span className={s.serviceTag} data-mine={inMine || undefined}>
                {chosen ? (inMine ? "No seu pacote" : "Fora do seu pacote") : inCount === packages.length ? "Em todos os pacotes" : `Em ${inCount} de ${packages.length} pacotes`}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- Datas importantes ---------- */

export function KeyDates({ base, deadline, booking, slots, openSurveys }: { base: string; deadline: string | null; booking: (Booking & { slot: Slot }) | null; slots: SlotWithAvailability[]; openSurveys: Survey[] }) {
  type Entry = { date: string; title: string; detail?: string; href: string };
  const entries: Entry[] = [];
  if (deadline) entries.push({ date: deadline, title: "Fim da adesão aos pacotes", href: `${base}/pacotes` });
  if (booking) entries.push({ date: booking.slot.date, title: "Seu Family Day", detail: `às ${booking.slot.time}`, href: `${base}/family-day` });
  else if (slots.length > 0) {
    // Só o primeiro dia aberto: os outros estão no cartão do Family Day.
    const first = [...new Set(slots.map((x) => x.date))].sort()[0]!;
    entries.push({ date: first, title: "Family Day começa", detail: "veja os horários", href: `${base}/family-day` });
  }
  for (const sv of openSurveys) if (sv.closesAt) entries.push({ date: sv.closesAt, title: `Pesquisa: ${sv.title}`, detail: "último dia", href: `${base}/pesquisas` });
  entries.sort((x, y) => x.date.localeCompare(y.date));
  if (entries.length === 0) return null;

  return (
    <section className={s.block} aria-labelledby="datas">
      <div className={s.head}>
        <h2 id="datas" className={s.h2}>Datas importantes</h2>
      </div>
      <ul className={s.dates}>
        {entries.map((e) => (
          <li key={e.title + e.date}>
            <Link href={e.href} className={s.date}>
              <DateTile date={e.date} label={formatWeekday(e.date).slice(0, 3)} size="sm" />
              <span>
                <span className={s.dateTitle}>{e.title}</span>
                {e.detail && <span className={s.dateDetail}>{e.detail}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export type { Notice };
