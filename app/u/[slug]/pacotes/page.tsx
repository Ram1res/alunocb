import type { Metadata } from "next";
import { ChoosePackage } from "@/components/app/ChoosePackage";
import a from "@/components/app/app.module.css";
import s from "@/components/app/pages.module.css";
import { Alert } from "@/components/ui/Alert";
import { IconCheck, serviceIcons } from "@/components/ui/icons";
import { loadUniversity } from "@/lib/context";
import { data } from "@/lib/data";
import { formatDate, formatPrice } from "@/lib/format";
import { SERVICE_ORDER, SERVICES } from "@/lib/services";

export const metadata: Metadata = { title: "Pacotes" };

/**
 * Pacotes da turma. No computador, uma tabela de comparação (serviços nas
 * linhas, pacotes nas colunas, o recomendado destacado); no celular, um cartão
 * por pacote. Os pacotes, serviços e valores são os da universidade do aluno.
 */
export default async function Pacotes({ params }: PageProps<"/u/[slug]/pacotes">) {
  const { slug } = await params;
  const ctx = await loadUniversity(slug);
  if (!ctx.ok) return null;
  const [packages, choice] = await Promise.all([data.packages.listByUniversity(slug), data.packages.choiceOf(ctx.student.id)]);
  const services = SERVICE_ORDER.filter((id) => packages.some((p) => p.services.includes(id)));
  const chosen = packages.find((p) => p.id === choice);
  const deadline = ctx.university.enrollmentDeadline;

  const Mark = ({ on }: { on: boolean }) =>
    on ? (
      <span className={s.yes}>
        <IconCheck size={16} strokeWidth={2.4} title="incluso" />
      </span>
    ) : (
      <span className={s.no}>
        <span aria-hidden="true">—</span>
        <span className="sr-only">não incluso</span>
      </span>
    );

  return (
    <div className={a.page}>
      <header className={a.pageHead}>
        <h1 className={a.h1}>Pacotes da sua turma</h1>
        <p className={a.lead}>
          {packages.length === 1 ? "Veja o que o pacote da sua turma inclui." : `Compare o que cada um dos ${packages.length} pacotes inclui.`}
          {deadline && <> A adesão vai até <strong>{formatDate(deadline)}</strong>.</>}
        </p>
      </header>

      {chosen && (
        <Alert tone="success" live>
          {/* TODO(texto): confirmar com a equipe como a adesão é finalizada. */}
          <strong>Você escolheu o {chosen.name}.</strong> A equipe da Casa Brasília vai entrar em contato para finalizar a adesão.
        </Alert>
      )}

      {packages.length === 0 ? (
        <p className={a.empty}>Os pacotes da sua turma ainda não foram publicados.</p>
      ) : (
        <>
          {/* Computador: tabela de comparação */}
          <div className={s.compareWrap}>
            <table className={s.compare}>
              <caption className="sr-only">Comparação dos pacotes da turma</caption>
              <thead>
                <tr>
                  <th scope="col" className={s.compareCorner}>
                    Serviços
                  </th>
                  {packages.map((p) => (
                    <th key={p.id} scope="col" data-rec={p.recommended || undefined} data-chosen={p.id === choice || undefined}>
                      <span className={s.compareTag}>{p.id === choice ? "Seu pacote" : p.recommended ? "Recomendado" : " "}</span>
                      <span className={s.compareName}>{p.name}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {services.map((id) => {
                  const Icon = serviceIcons[id];
                  return (
                    <tr key={id}>
                      <th scope="row">
                        <Icon size={24} />
                        <span>{SERVICES[id].name}</span>
                      </th>
                      {packages.map((p) => (
                        <td key={p.id} data-rec={p.recommended || undefined}>
                          <Mark on={p.services.includes(id)} />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">Valor</th>
                  {packages.map((p) => (
                    <td key={p.id} data-rec={p.recommended || undefined}>
                      <span className={s.price}>{formatPrice(p.priceCents)}</span>
                      {p.priceCents == null && <span className={s.priceNote}>a definir</span>}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td />
                  {packages.map((p) => (
                    <td key={p.id} data-rec={p.recommended || undefined}>
                      <ChoosePackage slug={slug} packageId={p.id} chosen={p.id === choice} name={p.name} />
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Celular: um cartão por pacote */}
          <ul className={s.packages}>
            {packages.map((p) => (
              <li key={p.id} className={s.pkg} data-rec={p.recommended || undefined} data-chosen={p.id === choice || undefined} aria-labelledby={`pkg-${p.id}`}>
                <div className={s.pkgHead}>
                  {(p.recommended || p.id === choice) && <span className={s.compareTag}>{p.id === choice ? "Seu pacote" : "Recomendado"}</span>}
                  <h2 id={`pkg-${p.id}`} className={s.pkgName}>{p.name}</h2>
                  <p className={s.price}>
                    {formatPrice(p.priceCents)} {p.priceCents == null && <span className={s.priceNote}>a definir</span>}
                  </p>
                </div>
                <ul className={s.pkgServices} aria-label={`O que o ${p.name} inclui`}>
                  {services.map((id) => {
                    const Icon = serviceIcons[id];
                    const on = p.services.includes(id);
                    return (
                      <li key={id} data-included={on || undefined}>
                        <Icon size={24} />
                        <span>{SERVICES[id].name}</span>
                        <Mark on={on} />
                      </li>
                    );
                  })}
                </ul>
                <div className={s.pkgAction}>
                  <ChoosePackage slug={slug} packageId={p.id} chosen={p.id === choice} name={p.name} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
