import { z } from "zod";

/**
 * Esquemas únicos de validação, usados no servidor (Server Actions) e, quando
 * útil, no cliente. Mensagens em português, dizendo o problema e como corrigir.
 */

const email = z
  .string({ error: "Informe o seu e-mail." })
  .trim()
  .min(1, "Informe o seu e-mail.")
  .email("Confira o e-mail: ele precisa ter o formato nome@exemplo.com.")
  .max(160, "E-mail longo demais.");

export const signInSchema = z.object({
  email,
  password: z.string({ error: "Informe a sua senha." }).min(1, "Informe a sua senha."),
});

export const signUpSchema = z.object({
  name: z.string({ error: "Informe o seu nome." }).trim().min(3, "Informe o seu nome completo.").max(120, "Nome longo demais."),
  email,
  password: z.string({ error: "Crie uma senha." }).min(8, "A senha precisa ter pelo menos 8 caracteres.").max(128, "Senha longa demais."),
  university: z.string({ error: "Selecione a sua universidade." }).min(1, "Selecione a sua universidade."),
  // Curso e turma é obrigatório (pedido do dono do projeto).
  course: z.string({ error: "Informe o seu curso e turma." }).trim().min(2, "Informe o seu curso e turma.").max(120, "Curso longo demais."),
  enrollment: z.string().trim().max(40, "Matrícula longa demais.").optional().transform((v) => v || undefined),
  isMinor: z.literal("on").optional().transform((v) => v === "on"),
  consent: z.literal("on", { error: "Para criar a conta, aceite a Política de privacidade e os Termos de uso." }),
});

export const bookSchema = z.object({ slotId: z.string().min(1, "Escolha um horário.") });
export const cancelSchema = z.object({ bookingId: z.string().min(1) });

export const preferencesSchema = z.object({
  email: z.literal("on").optional().transform((v) => v === "on"),
  whatsapp: z.literal("on").optional().transform((v) => v === "on"),
});

export type FieldErrors<T extends string = string> = Partial<Record<T, string>>;

/** Primeiro erro de cada campo, no formato que os formulários usam. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
