import "server-only";
import type { Session } from "./types";

export class AccessError extends Error {
  constructor(public slug: string) {
    super("Sem acesso a esta universidade.");
  }
}

/**
 * Regra única de acesso: o aluno só vê a própria universidade. Toda página em
 * /u/[slug] e toda Server Action passam por aqui. Quando houver painel da
 * equipe, os papéis entram nesta função.
 */
export function canAccessUniversity(session: Session | null, slug: string): boolean {
  return !!session && session.universitySlug === slug;
}

export function assertCanAccessUniversity(session: Session | null, slug: string): asserts session is Session {
  if (!session || !canAccessUniversity(session, slug)) throw new AccessError(slug);
}
