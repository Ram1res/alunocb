import type { Metadata } from "next";
import { Alert } from "@/components/ui/Alert";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Estampa } from "@/components/ui/Estampa";
import { Check, Field } from "@/components/ui/Field";
import * as I from "@/components/ui/icons";
import { Logo } from "@/components/ui/Logo";
import { Panel } from "@/components/ui/Panel";
import { Tag } from "@/components/ui/Tag";
import s from "./page.module.css";

export const metadata: Metadata = { title: "Componentes" };

const tones = ["family-day", "fotografia", "album", "area-vip", "baile", "colacao", "formatura"] as const;
const names: Record<(typeof tones)[number], string> = {
  "family-day": "Family Day",
  fotografia: "Fotografia",
  album: "Álbum",
  "area-vip": "Área VIP",
  baile: "Baile de formatura",
  colacao: "Colação de grau",
  formatura: "Formatura",
};

/** Referência interna do sistema de design (não aparece na navegação). */
export default function Componentes() {
  return (
    <main id="conteudo" className={`${s.page} paper`}>
      <header className={s.head}>
        <Logo variant="full" width={180} />
        <h1>Sistema de design</h1>
        <p>Tokens, tipografia e componentes base da Área do Aluno.</p>
      </header>

      <section className={s.block} aria-labelledby="t-tipo">
        <h2 id="t-tipo" className={s.label}>Tipografia</h2>
        <p className={s.d1}>Formatura</p>
        <p className={s.d2}>Family Day com a <span className="serif">família</span></p>
        <p className={s.d3}>Escolha o pacote da sua turma</p>
        <p className={s.body}>Texto corrido em Gilroy (SemiBold até a Light chegar). A New York aparece só como charme, em uma palavra por tela.</p>
      </section>

      <section className={s.block} aria-labelledby="t-servicos">
        <h2 id="t-servicos" className={s.label}>Serviços e cores</h2>
        <ul className={s.services}>
          {tones.map((t) => {
            const Icon = I.serviceIcons[t];
            return (
              <Panel as="li" tone={t} key={t} className={s.service}>
                <Icon size={56} />
                <span>{names[t]}</span>
              </Panel>
            );
          })}
        </ul>
      </section>

      <section className={s.block} aria-labelledby="t-icones">
        <h2 id="t-icones" className={s.label}>Ícones da marca (provisórios)</h2>
        <div className={s.icons}>
          <I.IconCapelo size={64} title="Formaturas" />
          <I.IconAliancas size={64} title="Casamentos" />
          <I.IconTaca size={64} title="Festas" />
          <I.IconCaneta size={64} title="Eventos corporativos" />
          <I.IconSino size={40} /><I.IconCalendario size={40} /><I.IconRelogio size={40} /><I.IconFixado size={40} /><I.IconCheck size={40} /><I.IconSeta size={40} />
        </div>
      </section>

      <section className={s.block} aria-labelledby="t-botoes">
        <h2 id="t-botoes" className={s.label}>Botões e etiquetas</h2>
        <div className={s.row}>
          <Button>Reservar Family Day</Button>
          <Button variant="secondary">Ver pacotes</Button>
          <Button variant="ghost">Cancelar</Button>
          <Button small>Pequeno</Button>
          <Button disabled>Indisponível</Button>
        </div>
        <div className={s.dark}>
          <ButtonLink href="/componentes" variant="light">Escolher pacote</ButtonLink>
          <Tag>Recomendado</Tag>
        </div>
        <div className={s.row}>
          <Tag>Fixado</Tag><Tag solid>Novo</Tag><Tag>3 vagas</Tag>
        </div>
      </section>

      <section className={s.block} aria-labelledby="t-form">
        <h2 id="t-form" className={s.label}>Formulário e avisos</h2>
        <form className={s.form}>
          <Field name="nome" label="Nome">{(a) => <input {...a} type="text" autoComplete="name" />}</Field>
          <Field name="email" label="E-mail" error="Informe um e-mail válido, como nome@exemplo.com.">{(a) => <input {...a} type="email" defaultValue="aluno@" />}</Field>
          <Field name="turma" label="Curso ou turma" optional hint="Como aparece na sua carteirinha.">{(a) => <input {...a} type="text" />}</Field>
          <Field name="uni" label="Universidade">{(a) => <select {...a} defaultValue=""><option value="" disabled>Selecione</option><option>IDP</option></select>}</Field>
          <Check name="ok">Li e aceito a Política de privacidade e os Termos de uso.</Check>
        </form>
        <div className={s.alerts}>
          <Alert tone="info"><strong>Aviso fixado.</strong> Exemplo de aviso informativo.</Alert>
          <Alert tone="success"><strong>Cadastro confirmado.</strong> Seu e-mail está na lista da universidade.</Alert>
          <Alert tone="warning"><strong>Aguardando confirmação da equipe.</strong> Avisaremos por e-mail.</Alert>
        </div>
      </section>

      <section className={s.estampa} aria-label="Estampa">
        <Estampa className={s.estampaSvg} />
        <Logo variant="mark" width={120} className={s.estampaLogo} />
      </section>
    </main>
  );
}
