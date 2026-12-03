import { DemoAccounts } from "@/components/auth/DemoAccounts";
import { ModalShell } from "@/components/auth/ModalShell";
import { SignInForm } from "@/components/auth/SignInForm";

/**
 * Entrar em janela: ao clicar em "Entrar" dentro do site, o formulário abre por
 * cima da página atual (rota interceptada). Abrindo /entrar direto, aparece a
 * página inteira. Depois de entrar, a pessoa vai para o painel e a janela fecha.
 */
export default function EntrarModal() {
  return (
    <ModalShell
      title="Entrar"
      tone="terracota"
      aside={
        <>
          <p>A área da sua turma</p>
          <p>Pacotes, Family Day e avisos da sua universidade.</p>
        </>
      }
    >
      <SignInForm />
      <DemoAccounts />
    </ModalShell>
  );
}
