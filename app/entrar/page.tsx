import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { DemoAccounts } from "@/components/auth/DemoAccounts";
import { SignInForm } from "@/components/auth/SignInForm";

export const metadata: Metadata = { title: "Entrar" };

export default async function Entrar({ searchParams }: PageProps<"/entrar">) {
  const { next, aviso } = await searchParams;
  return (
    <AuthShell
      title="Entrar"
      aside={
        <>
          <p>A área da sua turma</p>
          <p>Pacotes, Family Day e avisos da sua universidade.</p>
        </>
      }
    >
      <SignInForm
        next={typeof next === "string" ? next : undefined}
        notice={aviso === "sessao" ? "A sua sessão terminou. Entre de novo para continuar." : undefined}
      />
      <DemoAccounts />
    </AuthShell>
  );
}
