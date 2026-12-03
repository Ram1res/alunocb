import { AlarmClock } from "./art/AlarmClock";
import { RiseText } from "./RiseText";
import s from "./calendar.module.css";

/*
 * "Marque no seu calendário", como no vídeo da Casa Brasília:
 *  1. (ao entrar) o texto sobe palavra por palavra; uma faixa terracota sobe da
 *     base e o despertador sobe e dá um quique leve;
 *  2. (seguindo a rolagem, --p) a faixa desce e sai, a tela inteira vira terracota, com a
 *     estampa ondulada bem fraca; entram o aviso sobre a data e o cartão "Colações 2027".
 * Sem movimento, tudo aparece pronto sobre o pêssego.
 */

export function CalendarScene() {
  return (
    <div className={s.stage} data-play>
      <span className={s.waves} aria-hidden="true" />
      <div className={s.copy}>
        <RiseText text="Marque no seu **calendário**" as="h2" className={s.title} />
        {/* A data depende de cada instituição: ela é informada nos grupos e na área do aluno. */}
        <p className={s.second}>As informações sobre a data das colações serão divulgadas nos grupos e na sua área do aluno.</p>
        <p className={s.tile}>
          <span className={s.tileLabel}>Colações</span>
          <span className={s.tileDay}>2027</span>
        </p>
      </div>
      <div className={s.bandWrap} aria-hidden="true">
      <div className={s.band}>
        <span className={s.dots}>
          <i />
          <i />
          <i />
        </span>
        <AlarmClock className={s.clock} />
      </div>
      </div>
    </div>
  );
}
