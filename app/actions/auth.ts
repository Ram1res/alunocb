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

  const result = await signIn(parsed.data.email, parsed.data.password);
  if (!result.ok) return { status: "error", message: result.message, values };
  redirect(safeNext(form.get("next"), result.session.universitySlug));
}

export async function signUpAction(_prev: SignUpState, form: FormData): Promise<SignUpState> {
  const values = keep(form, ["name", "email", "university", "course", "enrollment"]);
  const parsed = signUpSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", message: "Confira os campos destacados.", errors: fieldErrors(parsed.error), values };

  const { university, ...rest } = parsed.data;
  const result = await signUp({ ...rest, universitySlug: university });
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
