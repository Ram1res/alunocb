import Image from "next/image";
import type { CSSProperties } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { IconEmbaixadores, serviceIcons } from "@/components/ui/icons";
import { Logo } from "@/components/ui/Logo";
import { SERVICES } from "@/lib/services";
import type { ServiceId } from "@/lib/types";
import { SCENE_COLORS, type SceneColorId } from "./sceneColors";
import { BeforeScene } from "./BeforeScene";
import { CalendarScene } from "./CalendarScene";
import { ChatCard } from "./ChatCard";
import { RiseText } from "./RiseText";
import { StoryMotion } from "./StoryMotion";
import s from "./story.module.css";

/*
 * Página de entrada (roteiro em docs/storyboard.md).
 *
 * A página rola normalmente. O capelo 3D fica fixo no meio da tela, girando
 * devagar, e o conteúdo passa por ele: a sensação é de que o capelo desce
 * pelos serviços. A tela inteira tem uma cor por vez; a cor vira quando um
 * trecho cruza o meio da tela (StoryMotion). Sem JavaScript, cada trecho tem
 * a própria cor de fundo. Textos novos e curtos estão marcados com TODO(texto).
 */

type Item = { id: string; name: string; summary: string; Icon: (p: { className?: string }) => React.ReactNode };

const fromCatalog = (id: ServiceId): Item => ({ id, name: SERVICES[id].name, summary: SERVICES[id].summary, Icon: serviceIcons[id] });

const LIGHT: Item[] = [fromCatalog("fotografia"), fromCatalog("album"), fromCatalog("area-vip"), fromCatalog("colacao")];
const WINE: Item[] = [
  fromCatalog("baile"),
  fromCatalog("formatura"),
  // TODO(texto): descrever o programa de Embaixadores.
  { id: "embaixadores", name: "Embaixadores", summary: "Alunos que representam a turma junto à Casa Brasília.", Icon: IconEmbaixadores },
];

/** Cores fixas do trecho (usadas sem JavaScript). */
function sceneStyle(id: SceneColorId): CSSProperties {
  const c = SCENE_COLORS[id];
  return { "--scene-bg": c.bg, "--scene-fg": c.fg } as CSSProperties;
}

function ServiceList({ items, offset }: { items: Item[]; offset: number }) {
  return (
    <ul className={s.serviceList}>
      {items.map(({ id, name, summary, Icon }, i) => (
        <li key={id} className={s.service} data-side={(offset + i) % 2 ? "right" : "left"} data-reveal>
          <Icon className={s.serviceIcon} />
          <h3 className={s.serviceName}>{name}</h3>
          <p className={s.serviceLine}>{summary}</p>
        </li>
      ))}
    </ul>
  );
}

export function Story() {
  return (
    <div className={s.story} data-story>
      <StoryMotion />

      {/* 01. Abertura: "Área do" · capelo · "aluno" */}
      <section className={`${s.scene} ${s.opening}`} data-scene-id="abertura" style={sceneStyle("abertura")} aria-labelledby="t-abertura">
        <Logo variant="full" width={66} className={s.openingMark} />
        <h1 id="t-abertura" className={s.openingTitle}>
          <span className={s.openingLeft}>Área do</span>
          <span className={s.capSlot} aria-hidden="true">
            {/* Pôster do capelo, renderizado do próprio 3D. Fica no lugar quando o 3D não roda. */}
            <Image className={s.poster} src="/capelo-chapado.webp" alt="" width={480} height={314} preload fetchPriority="high" sizes="(max-width: 899px) 34vw, 240px" data-cap-poster />
          </span>
          <span className={s.openingRight}>aluno</span>
          <span className="sr-only"> da Casa Brasília</span>
        </h1>
        <div className={s.openingActions}>
          <ButtonLink href="/cadastro" variant="scene" small>Criar conta</ButtonLink>
          <ButtonLink href="/entrar" variant="sceneGhost" small>Entrar</ButtonLink>
        </div>
      </section>

      {/* 02. "Sua formatura está chegando": o capelo sobe e cruza o texto; a tela vira pêssego */}
      <section className={`${s.scene} ${s.arrival}`} data-scene-id="formatura" data-split="formatura-depois" style={sceneStyle("formatura")} aria-label="Sua formatura está chegando">
        <div className={s.arrivalStage}>
          <RiseText text="Sua **formatura** está chegando" className={s.arrivalText} />
        </div>
      </section>

      {/* 03. Cartão de conversa: "Você precisa estar atento ao grupo!" */}
      <section className={`${s.scene} ${s.chat}`} data-scene-id="conversa" style={sceneStyle("conversa")} aria-label="Avisos e datas da turma">
        <div className={s.chatStage}>
          <ChatCard />
        </div>
      </section>

      {/* 03b. "Marque no seu calendário": despertador e cartões de data */}
      <section className={`${s.scene} ${s.calendar}`} data-scene-id="calendario" data-split="calendario-datas" data-progress style={sceneStyle("calendario")} aria-label="Datas das colações">
        <CalendarScene />
      </section>

      {/* 03c. "Mas antes": formandos e o círculo que cresce até o Family Day */}
      <section className={`${s.scene} ${s.before}`} data-scene-id="mas-antes" data-split="mas-antes-depois" data-progress style={sceneStyle("mas-antes")} aria-label="Mas antes">
        <BeforeScene />
      </section>

      {/* 03. Family Day: a foto começa grande e vai diminuindo até virar um cartão */}
      <section className={`${s.scene} ${s.familyDay}`} data-scene-id="family-day" style={sceneStyle("family-day")} aria-labelledby="t-fd" data-fd>
        <div className={s.fdStage}>
          <figure className={s.fdPhoto}>
            {/* Foto real enviada pelo dono do projeto (sessão de formatura com a família). */}
            <Image src="/fotos/family-day-familia-larga.jpg" alt="Formanda de beca e capelo com os pais e dois gatos, também de capelo, numa foto de estúdio." fill sizes="100vw" quality={80} />
          </figure>
          <div className={s.fdText}>
            <h2 id="t-fd" className={s.fdTitle}>Family Day</h2>
            {/* TODO(texto): data de exemplo; trocar pela data real da turma. */}
            <p className={s.fdLead}>O Family Day será no dia 23 de março.</p>
            <ButtonLink href="/cadastro" variant="scene">Reservar Family Day</ButtonLink>
          </div>
        </div>
      </section>

      {/* 04. Serviços: pequenos, dos dois lados; o capelo desce pelo meio */}
      <section className={`${s.scene} ${s.services}`} data-scene-id="servicos-claro" style={sceneStyle("servicos-claro")} aria-labelledby="t-servicos">
        {/* TODO(texto) */}
        <h2 id="t-servicos" className={s.tiny} data-reveal>
          O que a sua turma <strong>pode ter</strong>
        </h2>
        <ServiceList items={LIGHT} offset={0} />
      </section>
      <section className={`${s.scene} ${s.services} ${s.servicesWine}`} data-scene-id="servicos-laranja" style={sceneStyle("servicos-laranja")} aria-label="Mais serviços">
        <ServiceList items={WINE} offset={LIGHT.length} />
      </section>

      {/* 05. História */}
      <section className={`${s.scene} ${s.history}`} data-scene-id="historia" style={sceneStyle("historia")} aria-labelledby="t-historia">
        <h2 id="t-historia" className={s.historyText} data-reveal>
          Casa Brasília Eventos, há mais de <strong>20 anos de história</strong>.
        </h2>
      </section>

      {/* 06. Entrar: o convite sobre a foto da formanda, com a grade */}
      <section className={`${s.scene} ${s.enter}`} data-scene-id="entrar" style={sceneStyle("entrar")} aria-labelledby="t-entrar">
        {/* Foto real enviada pelo dono do projeto (cortada acima do canudo, onde aparece a marca da universidade). */}
        <Image className={s.enterPhoto} src="/fotos/entrar-formanda.jpg" alt="" fill sizes="100vw" quality={80} />
        <span className={s.enterShade} aria-hidden="true" />
        <div className={s.enterGrid} aria-hidden="true" />
        <h2 id="t-entrar" className={s.enterTitle} data-reveal>Entre na área da sua turma</h2>
        <div className={s.enterActions} data-reveal>
          <ButtonLink href="/cadastro" variant="scene">Criar conta</ButtonLink>
          <ButtonLink href="/entrar" variant="sceneGhost">Entrar</ButtonLink>
        </div>
      </section>
    </div>
  );
}
