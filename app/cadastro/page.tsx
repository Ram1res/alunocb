import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignUpForm } from "@/components/auth/SignUpForm";
import { data } from "@/lib/data";

export const metadata: Metadata = { title: "Criar conta" };

export default async function Cadastro() {
  const universities = await data.universities.listPublic();
  return (
    <AuthShell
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
    </AuthShell>
  );
}
