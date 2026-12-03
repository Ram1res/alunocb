"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { respondSurveyAction, type ActionState } from "@/app/actions/student";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { controlClass } from "@/components/ui/Field";
import type { Survey } from "@/lib/types";
import s from "./pages.module.css";

/**
 * Pesquisa. No computador, todas as perguntas aparecem; no celular, uma por vez
 * (data-stepper/data-current, só CSS decide o que esconder), com "Anterior" e
 * "Próxima" e o envio na última. Com erro, volta para a primeira pergunta errada.
 */
export function SurveyForm({ slug, survey }: { slug: string; survey: Survey }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(respondSurveyAction.bind(null, slug, survey.id), { status: "idle" });
  const [idx, setIdx] = useState(0);
  const top = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const total = survey.questions.length;
  const last = idx === total - 1;

  useEffect(() => {
    if (state.status !== "error") return;
    const firstBad = survey.questions.findIndex((q) => state.errors?.[q.id]);
    if (firstBad >= 0) setIdx(firstBad);
    top.current?.focus();
  }, [state, survey.questions]);

  const move = (to: number) => {
    setIdx(to);
    // Leva o foco para a pergunta nova (o rótulo dela).
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`[data-q="${to}"] [data-q-label]`)?.focus());
  };

  return (
    <form ref={form} action={action} className={s.survey} noValidate data-stepper={total > 1 || undefined} data-last={last || undefined}>
      <div ref={top} tabIndex={-1} className={s.focusTarget}>
        {state.status === "error" && <Alert tone="warning" live>{state.message}</Alert>}
      </div>
      <p className={s.stepCount} aria-live="polite">
        Pergunta {idx + 1} de {total}
      </p>
      {survey.questions.map((q, i) => {
        const err = state.errors?.[q.id];
        const errId = `${survey.id}-${q.id}-error`;
        const current = i === idx || undefined;
        return q.kind === "choice" ? (
          <fieldset key={q.id} className={s.question} data-q={i} data-current={current} aria-describedby={err ? errId : undefined} aria-invalid={err ? true : undefined}>
            <legend className={s.questionLabel} data-q-label tabIndex={-1}>{q.label}</legend>
            <div className={s.options}>
              {q.options.map((o) => (
                <label key={o} className={s.option}>
                  <input type="radio" name={q.id} value={o} required />
                  <span>{o}</span>
                </label>
              ))}
            </div>
            {err && <p id={errId} className={s.fieldError}>{err}</p>}
          </fieldset>
        ) : (
          <div key={q.id} className={s.question} data-q={i} data-current={current}>
            <label className={s.questionLabel} htmlFor={`${survey.id}-${q.id}`} data-q-label tabIndex={-1}>
              {q.label} <span className={s.optional}>(opcional)</span>
            </label>
            <textarea id={`${survey.id}-${q.id}`} name={q.id} rows={4} maxLength={q.maxLength} className={controlClass} aria-describedby={err ? errId : undefined} aria-invalid={err ? true : undefined} />
            {err && <p id={errId} className={s.fieldError}>{err}</p>}
          </div>
        );
      })}
      <div className={s.stepNav}>
        {idx > 0 && (
          <Button type="button" variant="secondary" small onClick={() => move(idx - 1)}>
            Anterior
          </Button>
        )}
        {!last && (
          <Button type="button" small onClick={() => move(idx + 1)}>
            Próxima
          </Button>
        )}
      </div>
      <Button type="submit" className={s.submit} disabled={pending}>
        {pending ? "Enviando…" : "Enviar respostas"}
      </Button>
    </form>
  );
}
