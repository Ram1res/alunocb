import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { canAccessUniversity } from "./access";
import { requireSession } from "./auth";
import { data } from "./data";
import type { Session, Student, University } from "./types";

export type UniversityContext =
  | { ok: true; session: Session; student: Student; university: University }
  | { ok: false; session: Session; ownSlug: string };

/**
 * Carrega o aluno e a universidade de /u/[slug], aplicando a regra de acesso.
 * Layout e páginas chamam esta função (memorizada por requisição): o layout não
 * é renderizado de novo em toda navegação, então cada página também confere.
 */
export const loadUniversity = cache(async (slug: string): Promise<UniversityContext> => {
  const session = await requireSession();
  if (!canAccessUniversity(session, slug)) return { ok: false, session, ownSlug: session.universitySlug };
  const [student, university] = await Promise.all([data.students.getById(session.studentId), data.universities.getBySlug(slug)]);
  if (!student || !university) redirect("/sessao/expirada");
  return { ok: true, session, student, university };
});
