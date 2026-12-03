import "server-only";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import type { Session } from "./types";

/**
 * Sessão em cookie httpOnly assinado (JWT HS256), como na guia de autenticação
 * do Next 16. O cookie guarda só o necessário para decidir acesso.
 */

export const SESSION_COOKIE = "aa_session";
const MAX_AGE_S = 60 * 60 * 24 * 7;

const g = globalThis as typeof globalThis & { __areaAlunoDevSecret?: string };

function secretKey(): Uint8Array {
  const fromEnv = process.env.SESSION_SECRET;
  if (fromEnv && fromEnv.length >= 32) return new TextEncoder().encode(fromEnv);
  if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") {
    throw new Error("Defina SESSION_SECRET (32 caracteres ou mais) antes de rodar em produção.");
  }
  // Desenvolvimento: segredo provisório, recriado a cada reinício do servidor.
  g.__areaAlunoDevSecret ??= crypto.randomUUID() + crypto.randomUUID();
  return new TextEncoder().encode(g.__areaAlunoDevSecret);
}

export async function encodeSession(session: Session): Promise<string> {
  return new SignJWT({ ...session })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_S}s`)
    .sign(secretKey());
}

export async function decodeSession(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    const { studentId, universitySlug, name } = payload as Partial<Session>;
    if (typeof studentId !== "string" || typeof universitySlug !== "string" || typeof name !== "string") return null;
    return { studentId, universitySlug, name };
  } catch {
    return null;
  }
}

export async function writeSessionCookie(session: Session) {
  (await cookies()).set(SESSION_COOKIE, await encodeSession(session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_S,
  });
}

export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
}
