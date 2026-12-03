import type { CSSProperties } from "react";
import { Logo } from "@/components/ui/Logo";
import s from "./chat.module.css";

/**
 * Cartão de conversa, como nos vídeos da Casa Brasília: uma janela terracota
 * (três pontinhos, avatar CB e um balão com a fala) que nasce deitada, fica em
 * pé como um celular e abre um painel com INFORMATIVO e DATAS, digitados letra
 * por letra. Toca uma vez quando entra na tela (StoryMotion marca data-in), só
 * com CSS; sem movimento, aparece pronto.
 *
 * Embaixo de cada título fica só o bloquinho (pílula sem texto), como no vídeo.
 */

/** Letras que aparecem uma a uma a partir de `start` ms. */
function Typed({ lines, start }: { lines: string[]; start: number }) {
  let i = 0;
  return (
    <span aria-hidden="true">
      {lines.map((line, l) => (
        <span key={l} className={s.line}>
          {[...line].map((ch) => (
            <span key={i} className={s.ch} style={{ "--t": `${start + i++ * 55}ms` } as CSSProperties}>
              {ch}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}

const T_INFO = 1700;
const T_DATAS = T_INFO + 11 * 55 + 300;

export function ChatCard() {
  return (
    <div className={s.card} data-play>
      <span className={s.dots} aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <div className={s.message}>
        <span className={s.avatar}>
          <Logo variant="mark" width={22} label="Casa Brasília" />
        </span>
        <h2 className={s.bubble}>Vocês precisam estar atentos a algumas informações.</h2>
      </div>
      <div className={s.panel}>
        <div className={s.item}>
          <h3 className={s.itemTitle}>
            <span className="sr-only">Informativo</span>
            <Typed lines={["INFOR", "MATIVO"]} start={T_INFO} />
          </h3>
          <span className={s.open} style={{ "--t": `${T_INFO + 11 * 55 + 80}ms` } as CSSProperties} aria-hidden="true" />
        </div>
        <div className={s.item}>
          <h3 className={s.itemTitle}>
            <span className="sr-only">Datas</span>
            <Typed lines={["DATAS"]} start={T_DATAS} />
          </h3>
          <span className={s.open} style={{ "--t": `${T_DATAS + 5 * 55 + 80}ms` } as CSSProperties} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
