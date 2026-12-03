"use client";

import { useActionState, useState } from "react";
import { deleteAccountAction, updatePreferencesAction, type ActionState } from "@/app/actions/student";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Check, Field } from "@/components/ui/Field";
import s from "./pages.module.css";

const idle: ActionState = { status: "idle" };

export function PreferencesForm({ slug, prefs }: { slug: string; prefs: { email: boolean; whatsapp: boolean } }) {
  const [state, action, pending] = useActionState(updatePreferencesAction.bind(null, slug), idle);
  return (
    <form action={action} className={s.prefs}>
      <fieldset className={s.question}>
        <legend className={s.questionLabel}>Avisar por</legend>
        <Check name="email" defaultChecked={prefs.email}>E-mail</Check>
        <Check name="whatsapp" defaultChecked={prefs.whatsapp}>WhatsApp</Check>
      </fieldset>
      {/* Só interface nesta etapa: nenhum e-mail ou mensagem é enviado ainda. */}
      <p className={s.note}>Os envios por e-mail e WhatsApp ainda não estão ativos.</p>
      <div className={s.confirmRow}>
        <Button type="submit" small disabled={pending}>{pending ? "Salvando…" : "Salvar preferências"}</Button>
        {state.status === "ok" && <span role="status" className={s.saved}>{state.message}</span>}
      </div>
    </form>
  );
}

export function DeleteAccount({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(deleteAccountAction.bind(null, slug), idle);
  if (!open) {
    return (
      <Button variant="secondary" small onClick={() => setOpen(true)}>
        Excluir minha conta
      </Button>
    );
  }
  return (
    <form action={action} className={s.danger}>
      <Alert tone="warning">
        <strong>Esta ação apaga a sua conta, a reserva do Family Day e as respostas das pesquisas.</strong> Não dá para desfazer.
      </Alert>
      <Field name="confirm" label="Para confirmar, digite EXCLUIR" error={state.errors?.confirm}>
        {(a) => <input {...a} type="text" autoComplete="off" autoCapitalize="characters" />}
      </Field>
      <div className={s.confirmRow}>
        <Button type="submit" small disabled={pending}>{pending ? "Excluindo…" : "Excluir conta"}</Button>
        <Button type="button" variant="ghost" small onClick={() => setOpen(false)}>Manter conta</Button>
      </div>
    </form>
  );
}
