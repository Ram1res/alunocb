"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { assertCanAccessUniversity } from "@/lib/access";
import { getSession, signOut } from "@/lib/auth";
import { data, DataError } from "@/lib/data";
import { bookSchema, cancelSchema, preferencesSchema } from "@/lib/schemas";

/**
 * Ações da área logada. Todas recebem o slug da universidade da página e passam
 * por assertCanAccessUniversity: um aluno nunca age sobre outra universidade,
 * mesmo que altere o slug na requisição.
 */

export type ActionState = { status: "idle" | "ok" | "error"; message?: string; errors?: Record<string, string> };

async function authorize(slug: string) {
  const session = await getSession();
  assertCanAccessUniversity(session, slug);
  return session;
}

function refresh(slug: string) {
  revalidatePath(`/u/${slug}`, "layout");
}

/* ---------- Notificações e avisos ---------- */

export async function markNotificationsReadAction(slug: string) {
  const session = await authorize(slug);
  await data.notifications.markAllRead(session.studentId);
  refresh(slug);
}

export async function markNoticeReadAction(slug: string, noticeId: string) {
  const session = await authorize(slug);
  const notices = await data.notices.listByUniversity(slug);
  if (!notices.some((n) => n.id === noticeId)) return;
  await data.notices.markRead(session.studentId, noticeId);
  refresh(slug);
}

export async function markAllNoticesReadAction(slug: string) {
  const session = await authorize(slug);
  await data.notices.markAllRead(session.studentId, slug);
  refresh(slug);
}

/* ---------- Pacotes ---------- */

export async function choosePackageAction(slug: string, packageId: string): Promise<ActionState> {
  const session = await authorize(slug);
  try {
    await data.packages.choose(session.studentId, slug, packageId);
  } catch (e) {
    if (e instanceof DataError) return { status: "error", message: e.message };
    throw e;
  }
  refresh(slug);
  return { status: "ok" };
}

/* ---------- Family Day ---------- */

export async function bookAction(slug: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const session = await authorize(slug);
  const student = await data.students.getById(session.studentId);
  if (student?.status !== "confirmed") {
    return { status: "error", message: "A reserva libera quando a equipe confirmar o seu cadastro." };
  }
  const parsed = bookSchema.safeParse({ slotId: form.get("slotId") ?? "" });
  if (!parsed.success) return { status: "error", message: "Escolha um horário antes de confirmar.", errors: { slotId: "Escolha um horário." } };
  try {
    await data.bookings.book(session.studentId, slug, parsed.data.slotId);
  } catch (e) {
    if (e instanceof DataError) return { status: "error", message: e.message };
    throw e;
  }
  refresh(slug);
  return { status: "ok", message: "Reserva confirmada." };
}

export async function cancelBookingAction(slug: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const session = await authorize(slug);
  const parsed = cancelSchema.safeParse({ bookingId: form.get("bookingId") ?? "" });
  if (!parsed.success) return { status: "error", message: "Reserva não encontrada." };
  try {
    await data.bookings.cancel(session.studentId, parsed.data.bookingId);
  } catch (e) {
    if (e instanceof DataError) return { status: "error", message: e.message };
    throw e;
  }
  refresh(slug);
  return { status: "ok", message: "Reserva cancelada." };
}

/* ---------- Pesquisas ---------- */

export async function respondSurveyAction(slug: string, surveyId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const session = await authorize(slug);
  const survey = (await data.surveys.listByUniversity(slug)).find((sv) => sv.id === surveyId);
  if (!survey) return { status: "error", message: "Pesquisa não encontrada." };

  // Esquema montado a partir das perguntas: escolha obrigatória e dentro das opções; texto opcional e com limite.
  const shape = Object.fromEntries(
    survey.questions.map((q) => [
      q.id,
      q.kind === "choice"
        ? z.enum(q.options as [string, ...string[]], { error: "Escolha uma opção." })
        : z.string().trim().max(q.maxLength, `Use no máximo ${q.maxLength} caracteres.`).optional().default(""),
    ]),
  );
  const parsed = z.object(shape).safeParse(Object.fromEntries(survey.questions.map((q) => [q.id, form.get(q.id) ?? undefined])));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return { status: "error", message: "Responda as perguntas destacadas.", errors };
  }
  try {
    await data.surveys.respond({ surveyId, studentId: session.studentId, answers: parsed.data as Record<string, string> });
  } catch (e) {
    if (e instanceof DataError) return { status: "error", message: e.message };
    throw e;
  }
  refresh(slug);
  return { status: "ok", message: "Resposta enviada. Obrigado!" };
}

/* ---------- Perfil ---------- */

export async function updatePreferencesAction(slug: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const session = await authorize(slug);
  const prefs = preferencesSchema.parse({ email: form.get("email") ?? undefined, whatsapp: form.get("whatsapp") ?? undefined });
  await data.students.updateNotifications(session.studentId, prefs);
  refresh(slug);
  return { status: "ok", message: "Preferências salvas." };
}

/** SIMULAÇÃO de exclusão de conta. Na versão real: registrar o pedido e cumprir o prazo da LGPD. */
export async function deleteAccountAction(slug: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const session = await authorize(slug);
  if (form.get("confirm") !== "EXCLUIR") {
    return { status: "error", message: "Digite EXCLUIR, em maiúsculas, para confirmar.", errors: { confirm: "Digite EXCLUIR para confirmar." } };
  }
  await data.students.delete(session.studentId);
  await signOut();
  redirect("/");
}
