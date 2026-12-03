import type { Metadata } from "next";
import a from "@/components/app/app.module.css";
import s from "@/components/app/pages.module.css";
import { SurveyForm } from "@/components/app/SurveyForm";
import { IconCheck } from "@/components/ui/icons";
import { Tag } from "@/components/ui/Tag";
import { loadUniversity } from "@/lib/context";
import { data } from "@/lib/data";
import { formatDate, formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Pesquisas" };

export default async function Pesquisas({ params }: PageProps<"/u/[slug]/pesquisas">) {
  const { slug } = await params;
  const ctx = await loadUniversity(slug);
  if (!ctx.ok) return null;
  const [surveys, responses] = await Promise.all([data.surveys.listByUniversity(slug), data.surveys.responsesFor(ctx.student.id)]);

  return (
    <div className={a.page}>
      <header className={a.pageHead}>
        <h1 className={a.h1}>Pesquisas</h1>
        <p className={a.lead}>As respostas ajudam a equipe a organizar os eventos da sua turma.</p>
      </header>
      {surveys.length === 0 && <p className={a.empty}>Nenhuma pesquisa aberta.</p>}
      {surveys.map((sv) => {
        const response = responses.find((r) => r.surveyId === sv.id);
        return (
          <section key={sv.id} className={s.surveyBlock} aria-labelledby={`sv-${sv.id}`}>
            <div className={s.surveyHead}>
              <h2 id={`sv-${sv.id}`} className={a.h2}>{sv.title}</h2>
              {response ? (
                <Tag>
                  <IconCheck size={14} /> Respondida
                </Tag>
              ) : (
                sv.closesAt && <span className={a.date}>Até {formatDate(sv.closesAt)}</span>
              )}
            </div>
            <p className={a.lead}>{sv.description}</p>
            {response ? (
              <dl className={s.answers}>
                {sv.questions.map((q) => (
                  <div key={q.id}>
                    <dt>{q.label}</dt>
                    <dd>{response.answers[q.id] || "Sem resposta"}</dd>
                  </div>
                ))}
                <p className={a.date}>Enviada em {formatDateTime(response.submittedAt)}</p>
              </dl>
            ) : (
              <SurveyForm slug={slug} survey={sv} />
            )}
          </section>
        );
      })}
    </div>
  );
}
