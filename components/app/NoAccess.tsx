import { ButtonLink } from "@/components/ui/Button";
import s from "./app.module.css";

/** Mostrado quando o aluno tenta abrir a página de outra universidade. */
export function NoAccess({ ownSlug }: { ownSlug: string }) {
  return (
    <main id="conteudo" className={s.noAccess}>
      <h1>Sem acesso</h1>
      <p>Esta página é de outra universidade. Você só pode ver a área da sua turma.</p>
      <ButtonLink href={`/u/${ownSlug}`}>Ir para a minha universidade</ButtonLink>
    </main>
  );
}
