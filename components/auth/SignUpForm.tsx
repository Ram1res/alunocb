"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { signUpAction, type SignUpState } from "@/app/actions/auth";
import { Alert } from "@/components/ui/Alert";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Check, Field } from "@/components/ui/Field";
import type { PublicUniversity } from "@/lib/data/repositories";
import s from "./auth.module.css";

export function SignUpForm({ universities }: { universities: PublicUniversity[] }) {
  const [state, action, pending] = useActionState<SignUpState, FormData>(signUpAction, { status: "idle" });
  const focusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status !== "idle") focusRef.current?.focus();
  }, [state]);

  if (state.status === "done") {
    const confirmed = state.outcome === "confirmed";
    return (
      <div className={s.result} ref={focusRef} tabIndex={-1} role="status">
        <p className={s.resultTitle}>{confirmed ? "Cadastro confirmado" : "Aguardando confirmação da equipe"}</p>
        <p>
          {confirmed
            ? `Tudo certo, ${state.firstName}. Encontramos você na lista da ${state.universityName}.`
            : `Recebemos o seu cadastro, ${state.firstName}. O seu e-mail ou matrícula não está na lista da ${state.universityName}, então a equipe da Casa Brasília vai confirmar manualmente. Enquanto isso, você já pode ver os pacotes e os avisos.`}
        </p>
        <ButtonLink href={`/u/${state.universitySlug}`}>Ir para o painel</ButtonLink>
      </div>
    );
  }

  const errors = state.status === "error" ? state.errors ?? {} : {};
  const values = state.status === "error" ? state.values ?? {} : {};

  return (
    <>
      {/* A chave recria os campos com o que a pessoa digitou a cada resposta. */}
      <form key={JSON.stringify(values)} className={s.form} action={action} noValidate>
        {state.status === "error" && (
          <div ref={focusRef} tabIndex={-1}>
            <Alert tone="warning" live>{state.message}</Alert>
          </div>
        )}
        <Field name="name" label="Nome completo" error={errors.name}>
          {(a) => <input {...a} type="text" autoComplete="name" required defaultValue={values.name} />}
        </Field>
        <Field name="email" label="E-mail" error={errors.email}>
          {(a) => <input {...a} type="email" autoComplete="email" inputMode="email" required defaultValue={values.email} />}
        </Field>
        <Field name="password" label="Senha" hint="Pelo menos 8 caracteres." error={errors.password}>
          {(a) => <input {...a} type="password" autoComplete="new-password" minLength={8} required />}
        </Field>
        <Field name="university" label="Universidade" error={errors.university}>
          {(a) => (
            <select {...a} required defaultValue={values.university ?? ""}>
              <option value="" disabled>Selecione</option>
              {universities.map((u) => <option key={u.slug} value={u.slug}>{u.name}</option>)}
            </select>
          )}
        </Field>
        <div className={s.row2}>
          <Field name="course" label="Curso e turma" hint="Ex.: Direito, turma de 2027." error={errors.course}>
            {(a) => <input {...a} type="text" required defaultValue={values.course} />}
          </Field>
          <Field name="enrollment" label="Matrícula" optional error={errors.enrollment}>
            {(a) => <input {...a} type="text" autoCapitalize="characters" defaultValue={values.enrollment} />}
          </Field>
        </div>
        {/* No futuro, menores de idade vão precisar do consentimento de um responsável. */}
        <Check name="isMinor">Tenho menos de 18 anos.</Check>
        <Check name="consent" required error={errors.consent}>
          Li e aceito a <Link href="/privacidade">Política de privacidade</Link> e os <Link href="/termos">Termos de uso</Link>.
        </Check>
        <Button type="submit" block disabled={pending} aria-disabled={pending}>
          {pending ? "Criando conta…" : "Criar conta"}
        </Button>
      </form>
      <p className={s.after}>
        Já tem conta? <Link href="/entrar" replace>Entrar</Link>
      </p>
    </>
  );
}
