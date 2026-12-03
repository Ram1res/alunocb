/**
 * Endereço do site principal. Vem do ambiente para não haver URL fixa no código:
 * em produção a Área do Aluno roda em um subdomínio próprio.
 */
export const MAIN_SITE_URL = process.env.NEXT_PUBLIC_MAIN_SITE_URL?.replace(/\/$/, "") || null;

export const BRAND = {
  name: "Casa Brasília",
  product: "Área do Aluno",
  // Fatos fornecidos pelo dono do projeto. Não acrescentar números sem fonte.
  facts: { history: "mais de 20 anos de história" },
} as const;
