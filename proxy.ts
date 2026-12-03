import { decodeJwt } from "jose";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Checagem OTIMISTA (só lê o cookie, sem banco e sem validar a assinatura).
 * A verificação de verdade acontece nas páginas e em cada Server Action
 * (lib/auth.ts + lib/access.ts). Aqui só evitamos telas desnecessárias:
 *  - /u/* sem cookie → /entrar
 *  - entrada, entrar e cadastro com cookie → painel da universidade do aluno
 */
const COOKIE = "aa_session";

function slugFrom(token: string): string | null {
  try {
    const { universitySlug, exp } = decodeJwt(token);
    if (typeof exp === "number" && exp * 1000 < Date.now()) return null;
    return typeof universitySlug === "string" && /^[a-z0-9-]+$/.test(universitySlug) ? universitySlug : null;
  } catch {
    return null;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(COOKIE)?.value;

  if (pathname.startsWith("/u/")) {
    if (!token) {
      const url = new URL("/entrar", request.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // Server Actions (POST) seguem direto: o próprio formulário decide para onde ir.
  if (token && request.method === "GET") {
    const slug = slugFrom(token);
    if (slug) return NextResponse.redirect(new URL(`/u/${slug}`, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/entrar", "/cadastro", "/u/:path*"],
};
