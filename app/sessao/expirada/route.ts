import { NextResponse, type NextRequest } from "next/server";

/**
 * Cookie de sessão inválido ou vencido (por exemplo, depois de reiniciar o
 * servidor de demonstração): apaga o cookie e volta para o login. Sem isso o
 * proxy, que só faz a checagem otimista, poderia criar um ciclo de redirecionamento.
 */
export function GET(request: NextRequest) {
  const url = new URL("/entrar", request.url);
  url.searchParams.set("aviso", "sessao");
  const response = NextResponse.redirect(url);
  response.cookies.delete("aa_session");
  return response;
}
