import { ModalShell } from "@/components/auth/ModalShell";
import { SignUpForm } from "@/components/auth/SignUpForm";
import { data } from "@/lib/data";

/**
 * Cadastro em janela: ao clicar em "Criar conta" dentro do site, o formulário
 * abre por cima da página atual (rota interceptada). Abrindo /cadastro direto
 * (link compartilhado ou recarregando), aparece a página inteira de cadastro.
 */
export default async function CadastroModal() {
  const universities = await data.universities.listPublic();
  return (
    <ModalShell
      title="Criar conta"
      tone="verde"
      aside={
        <>
          <p>Comece pela sua universidade</p>
          <p>Se o seu e-mail ou matrícula estiver na lista da turma, o cadastro é confirmado na hora.</p>
        </>
      }
    >
      <SignUpForm universities={universities} />
    </ModalShell>
  );
}
