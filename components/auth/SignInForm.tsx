"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { signInAction, type FormState } from "@/app/actions/auth";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import s from "./auth.module.css";

export function SignInForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(signInAction, { status: "idle" });
  const summary = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status === "error") summary.current?.focus();
  }, [state]);

  return (
    <>
      {notice && state.status === "idle" && <Alert tone="warning">{notice}</Alert>}
      <form className={s.form} action={action} noValidate>
        {state.status === "error" && (
          <div ref={summary} tabIndex={-1}>
            <Alert tone="warning" live>{state.message}</Alert>
          </div>
        )}
        {next && <input type="hidden" name="next" value={next} />}
        <Field name="email" label="E-mail" error={state.errors?.email}>
          {(a) => <input {...a} type="email" autoComplete="email" inputMode="email" required defaultValue={state.values?.email} />}
        </Field>
        <Field name="password" label="Senha" error={state.errors?.password}>
          {(a) => <input {...a} type="password" autoComplete="current-password" required />}
        </Field>
        <Button type="submit" block disabled={pending} aria-disabled={pending}>
          {pending ? "Entrando…" : "Entrar"}
        </Button>
      </form>
      <p className={s.after}>
        Ainda não tem conta? <Link href="/cadastro" replace>Criar conta</Link>
      </p>
    </>
  );
}
