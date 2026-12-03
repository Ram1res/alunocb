"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { bookAction, cancelBookingAction, type ActionState } from "@/app/actions/student";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { DateTile } from "@/components/ui/DateTile";
import s from "./pages.module.css";

export type SlotView = { id: string; date: string; time: string; remaining: number; dayLabel: string; weekday: string };
export type CurrentBooking = { id: string; slotId: string; date: string; label: string };

const idle: ActionState = { status: "idle" };

/** Agendamento do Family Day: dia → horário (com vagas) → confirmar; ver, remarcar e cancelar. */
export function BookingPanel({ slug, slots, current, canBook }: { slug: string; slots: SlotView[]; current: CurrentBooking | null; canBook: boolean }) {
  const [picking, setPicking] = useState(!current);
  const [bookState, book, booking] = useActionState(bookAction.bind(null, slug), idle);
  const [cancelState, cancel, cancelling] = useActionState(cancelBookingAction.bind(null, slug), idle);
  const [confirmCancel, setConfirmCancel] = useState(false);
  // Mostra sempre o resultado da última ação (reservar/remarcar ou cancelar).
  const [message, setMessage] = useState<ActionState | null>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  // Depois de reservar ou cancelar, fecha o seletor e leva o foco para a mensagem.
  useEffect(() => {
    if (bookState.status === "idle") return;
    if (bookState.status === "ok") setPicking(false);
    setMessage(bookState);
  }, [bookState]);
  useEffect(() => {
    if (cancelState.status === "idle") return;
    if (cancelState.status === "ok") {
      setConfirmCancel(false);
      setPicking(true);
    }
    setMessage(cancelState);
  }, [cancelState]);
  // O foco vai para a mensagem depois que ela é desenhada.
  useEffect(() => {
    if (message) statusRef.current?.focus();
  }, [message]);

  return (
    <div className={s.booking}>
      <div ref={statusRef} tabIndex={-1} className={s.focusTarget}>
        {message && (
          <Alert tone={message.status === "ok" ? "success" : "warning"} live>
            {message.message}
          </Alert>
        )}
      </div>

      {current && (
        <section className={s.current} data-palette="marfim" aria-labelledby="reserva-atual">
          <h2 id="reserva-atual" className={s.currentLabel}>Sua reserva</h2>
          <div className={s.currentRow}>
            <DateTile date={current.date} label="Dia" />
            <p className={s.currentWhen}>{current.label}</p>
          </div>
          <div className={s.currentActions}>
            {!picking && (
              <Button variant="secondary" small onClick={() => setPicking(true)}>
                Remarcar
              </Button>
            )}
            {!confirmCancel ? (
              <Button variant="ghost" small onClick={() => setConfirmCancel(true)}>
                Cancelar reserva
              </Button>
            ) : (
              <form action={cancel} className={s.confirmCancel}>
                <input type="hidden" name="bookingId" value={current.id} />
                <span>Cancelar mesmo? O horário fica livre para outra família.</span>
                <Button type="submit" small disabled={cancelling}>
                  {cancelling ? "Cancelando…" : "Sim, cancelar"}
                </Button>
                <Button type="button" variant="ghost" small onClick={() => setConfirmCancel(false)}>
                  Manter reserva
                </Button>
              </form>
            )}
          </div>
        </section>
      )}

      {picking &&
        (canBook ? (
          <Picker slots={slots} currentSlotId={current?.slotId} action={book} pending={booking} rescheduling={!!current} error={bookState.errors?.slotId} onCancel={current ? () => setPicking(false) : undefined} />
        ) : (
          <Alert tone="warning">
            <strong>A reserva libera quando a equipe confirmar o seu cadastro.</strong> Você recebe um aviso assim que isso acontecer.
          </Alert>
        ))}
    </div>
  );
}

type Step = "dia" | "horario" | "confirmar";
const STEPS: { id: Step; label: string }[] = [
  { id: "dia", label: "Dia" },
  { id: "horario", label: "Horário" },
  { id: "confirmar", label: "Confirmar" },
];

/** Uma etapa por vez: dia → horário → confirmar. O foco vai para o título de cada etapa. */
function Picker({
  slots,
  currentSlotId,
  action,
  pending,
  rescheduling,
  error,
  onCancel,
}: {
  slots: SlotView[];
  currentSlotId?: string;
  action: (form: FormData) => void;
  pending: boolean;
  rescheduling: boolean;
  error?: string;
  onCancel?: () => void;
}) {
  const days = [...new Map(slots.map((x) => [x.date, x])).values()];
  const [step, setStep] = useState<Step>(error ? "confirmar" : "dia");
  const [day, setDay] = useState<string>();
  const [slotId, setSlotId] = useState<string>();
  const title = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const daySlots = slots.filter((x) => x.date === day);
  const chosen = slots.find((x) => x.id === slotId);
  const chosenDay = days.find((d) => d.date === day);

  useEffect(() => {
    if (moved.current) title.current?.focus();
  }, [step]);
  const go = (next: Step) => {
    moved.current = true;
    setStep(next);
  };

  if (days.length === 0) return <p>Ainda não há horários abertos. Avisaremos quando a equipe abrir a agenda.</p>;

  return (
    <form action={action} className={s.picker}>
      <ol className={s.progress} aria-label="Etapas">
        {STEPS.map((st) => (
          <li key={st.id} aria-current={st.id === step ? "step" : undefined}>
            {st.label}
          </li>
        ))}
      </ol>

      {step === "dia" && (
        <section className={s.step} aria-labelledby="etapa-dia">
          <h3 id="etapa-dia" ref={title} tabIndex={-1} className={s.stepTitle}>Escolha o dia</h3>
          <div className={s.days}>
            {days.map((d) => {
              const open = slots.filter((x) => x.date === d.date && x.remaining > 0).length;
              return (
                <button
                  key={d.date}
                  type="button"
                  className={s.day}
                  disabled={open === 0}
                  onClick={() => {
                    setDay(d.date);
                    setSlotId(undefined);
                    go("horario");
                  }}
                >
                  <DateTile date={d.date} label={d.weekday.slice(0, 3)} />
                  <span className={s.dayCount}>{open === 0 ? "Lotado" : `${open} ${open === 1 ? "horário" : "horários"}`}</span>
                </button>
              );
            })}
          </div>
          {onCancel && (
            <div className={s.confirmRow}>
              <button type="button" className={s.linkButton} onClick={onCancel}>
                Manter a reserva atual
              </button>
            </div>
          )}
        </section>
      )}

      {step === "horario" && chosenDay && (
        <section className={s.step} aria-labelledby="etapa-horario">
          <div className={s.chosenRow}>
            <DateTile date={chosenDay.date} label={chosenDay.weekday.slice(0, 3)} size="sm" />
            <button type="button" className={s.linkButton} onClick={() => go("dia")}>
              Trocar o dia
            </button>
          </div>
          <h3 id="etapa-horario" ref={title} tabIndex={-1} className={s.stepTitle}>Escolha o horário</h3>
          <div className={s.times}>
            {daySlots.map((x) => {
              const full = x.remaining === 0;
              const mine = x.id === currentSlotId;
              return (
                <button
                  key={x.id}
                  type="button"
                  className={s.time}
                  disabled={full || mine}
                  onClick={() => {
                    setSlotId(x.id);
                    go("confirmar");
                  }}
                >
                  <span className={s.timeHour}>{x.time}</span>
                  <span className={s.timeLeft}>{mine ? "Sua reserva" : full ? "Lotado" : `${x.remaining} ${x.remaining === 1 ? "vaga" : "vagas"}`}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {step === "confirmar" && (
        <section className={s.step} aria-labelledby="etapa-confirmar">
          <h3 id="etapa-confirmar" ref={title} tabIndex={-1} className={s.stepTitle}>Confirme</h3>
          <input type="hidden" name="slotId" value={slotId ?? ""} />
          <p className={s.summary}>{chosen ? `${chosen.weekday}, ${chosen.dayLabel}, às ${chosen.time}` : "Escolha um horário para continuar."}</p>
          {error && (
            <p id="slot-error" className={s.fieldError} role="alert">
              {error}
            </p>
          )}
          <div className={s.confirmRow}>
            <Button type="submit" disabled={!chosen || pending}>
              {pending ? "Confirmando…" : rescheduling ? "Confirmar remarcação" : "Confirmar reserva"}
            </Button>
            <button type="button" className={s.linkButton} onClick={() => go(chosen ? "horario" : "dia")}>
              Trocar o horário
            </button>
          </div>
        </section>
      )}
    </form>
  );
}
