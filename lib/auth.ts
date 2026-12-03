import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { data, DataError } from "./data";
import { clearSessionCookie, decodeSession, SESSION_COOKIE, writeSessionCookie } from "./session";
import type { Session, Student } from "./types";

/*
 * AUTENTICAÇÃO SIMULADA. A interface (getSession, signIn, signUp, signOut) é a
 * mesma que a versão real vai ter; a diferença está na camada de dados, que
 * compara a senha em texto puro. ISSO NÃO É SEGURO e não pode ir para produção:
 * a versão real precisa de hash de senha (argon2/bcrypt), limite de tentativas e
 * confirmação de e-mail.
 */

/** Sessão da requisição atual (lida uma vez por renderização). */
export const getSession = cache(async (): Promise<Session | null> => {
  const session = await decodeSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) return null;
  // A conta pode ter sido excluída depois que o cookie foi emitido.
  const student = await data.students.getById(session.studentId);
  return student ? session : null;
});

/**
 * Para páginas que exigem login. Se há cookie mas ele não vale mais, passa por
 * /sessao/expirada para apagá-lo antes de voltar ao login.
 */
export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (session) return session;
  const hasCookie = (await cookies()).has(SESSION_COOKIE);
  redirect(hasCookie ? "/sessao/expirada" : "/entrar");
}

export const getCurrentStudent = cache(async (): Promise<Student | null> => {
  const session = await getSession();
  return session ? data.students.getById(session.studentId) : null;
});

export type SignInResult = { ok: true; session: Session } | { ok: false; message: string };

export async function signIn(email: string, password: string): Promise<SignInResult> {
  const account = await data.students.findAccountByEmail(email);
  // SIMULAÇÃO: comparação em texto puro. Inseguro.
  if (!account || account.password !== password) {
    return { ok: false, message: "E-mail ou senha não conferem. Confira os dois e tente de novo." };
  }
  const session: Session = { studentId: account.id, universitySlug: account.universitySlug, name: account.name };
  await writeSessionCookie(session);
  return { ok: true, session };
}

export type SignUpInput = {
  name: string;
  email: string;
  password: string;
  universitySlug: string;
  course?: string;
  enrollment?: string;
  isMinor: boolean;
};

export type SignUpResult = { ok: true; student: Student } | { ok: false; field?: string; message: string };

export async function signUp(input: SignUpInput): Promise<SignUpResult> {
  const university = await data.universities.getBySlug(input.universitySlug);
  if (!university) return { ok: false, field: "university", message: "Selecione uma universidade da lista." };
  try {
    const student = await data.students.create({ ...input, consentAt: data.now() });
    await writeSessionCookie({ studentId: student.id, universitySlug: student.universitySlug, name: student.name });
    return { ok: true, student };
  } catch (e) {
    if (e instanceof DataError && e.code === "conflict") {
      return { ok: false, field: "email", message: "Já existe uma conta com este e-mail. Entre com ele ou use outro." };
    }
    throw e;
  }
}

export async function signOut() {
  await clearSessionCookie();
}
