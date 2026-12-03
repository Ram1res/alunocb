import type { Metadata } from "next";
import a from "@/components/app/app.module.css";
import s from "@/components/app/pages.module.css";
import { DeleteAccount, PreferencesForm } from "@/components/app/ProfileForms";
import { loadUniversity } from "@/lib/context";

export const metadata: Metadata = { title: "Perfil" };

export default async function Perfil({ params }: PageProps<"/u/[slug]/perfil">) {
  const { slug } = await params;
  const ctx = await loadUniversity(slug);
  if (!ctx.ok) return null;
  const { student, university } = ctx;
  const rows: [string, string][] = [
    ["Nome", student.name],
    ["E-mail", student.email],
    ["Universidade", university.name],
    ["Curso e turma", student.course ?? "Não informado"],
    ["Matrícula", student.enrollment ?? "Não informada"],
    ["Cadastro", student.status === "confirmed" ? "Confirmado" : "Aguardando confirmação da equipe"],
    ["Menor de idade", student.isMinor ? "Sim" : "Não"],
  ];

  return (
    <div className={a.page}>
      <header className={a.pageHead}>
        <h1 className={a.h1}>Perfil</h1>
      </header>

      <section className={s.profileBlock} aria-labelledby="dados">
        <h2 id="dados" className={a.h2}>Seus dados</h2>
        <dl className={s.data}>
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        {/* TODO(texto): definir o canal oficial para correção de dados. */}
        <p className={s.note}>Para corrigir algum dado, fale com a equipe da Casa Brasília.</p>
      </section>

      <section className={s.profileBlock} aria-labelledby="notificacoes">
        <h2 id="notificacoes" className={a.h2}>Notificações</h2>
        <PreferencesForm slug={slug} prefs={student.notifications} />
      </section>

      <section className={s.profileBlock} aria-labelledby="conta">
        <h2 id="conta" className={a.h2}>Conta</h2>
        <DeleteAccount slug={slug} />
      </section>
    </div>
  );
}
