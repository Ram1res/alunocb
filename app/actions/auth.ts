"use server";

import { redirect } from "next/navigation";
import { signIn, signOut, signUp } from "@/lib/auth";
import { fieldErrors, signInSchema, signUpSchema } from "@/lib/schemas";
import type { StudentStatus } from "@/lib/types";

export type FormState = {
  status: "idle" | "error";
  message?: string;
  errors?: Record<string, string>;
  /** Devolve o que a pessoa digitou (nunca a senha). */
  values?: Record<string, string>;
};

export type SignUpState =
  | FormState
  | { status: "done"; outcome: StudentStatus; universitySlug: string; universityName: string; firstName: string };

/** Mensagem clara quando o servidor está sem SESSION_SECRET (ex.: deploy novo na Vercel). */
const MISSING_SECRET = "O servidor ainda não está configurado: falta a variável SESSION_SECRET. Cadastre-a nas variáveis do projeto (veja o README) e faça um novo deploy.";
const isMissingSecret = (e: unknown) => e instanceof Error && e.message.startsWith("Defina SESSION_SECRET");

function keep(form: FormData, keys: string[]) {
  return Object.fromEntries(keys.map((k) => [k, String(form.get(k) ?? "")]));
}

/** Só aceita voltar para uma rota interna da universidade do aluno. */
function safeNext(next: unknown, slug: string): string {
  const fallback = `/u/${slug}`;
  if (typeof next !== "string") return fallback;
  return next === fallback || next.startsWith(`${fallback}/`) ? next : fallback;
}

export async function signInAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = signInSchema.safeParse(Object.fromEntries(form));
  const values = keep(form, ["email"]);
  if (!parsed.success) return { status: "error", message: "Confira os campos destacados.", errors: fieldErrors(parsed.error), values };

  let result: Awaited<ReturnType<typeof signIn>>;
  try {
    result = await signIn(parsed.data.email, parsed.data.password);
  } catch (e) {
    if (isMissingSecret(e)) return { status: "error", message: MISSING_SECRET, values };
    throw e;
  }
  if (!result.ok) return { status: "error", message: result.message, values };
  redirect(safeNext(form.get("next"), result.session.universitySlug));
}

export async function signUpAction(_prev: SignUpState, form: FormData): Promise<SignUpState> {
  const values = keep(form, ["name", "email", "university", "course", "enrollment"]);
  const parsed = signUpSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", message: "Confira os campos destacados.", errors: fieldErrors(parsed.error), values };

  const { university, ...rest } = parsed.data;
  let result: Awaited<ReturnType<typeof signUp>>;
  try {
    result = await signUp({ ...rest, universitySlug: university });
  } catch (e) {
    if (isMissingSecret(e)) return { status: "error", message: MISSING_SECRET, values };
    throw e;
  }
  if (!result.ok) {
    return { status: "error", message: result.message, errors: result.field ? { [result.field]: result.message } : undefined, values };
  }
  const { data } = await import("@/lib/data");
  const uni = await data.universities.getBySlug(university);
  return {
    status: "done",
    outcome: result.student.status,
    universitySlug: university,
    universityName: uni?.name ?? university,
    firstName: result.student.name.split(" ")[0] ?? result.student.name,
  };
}

export async function signOutAction() {
  await signOut();
  redirect("/");
}
