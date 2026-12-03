import { Graduates } from "./art/Graduates";
import { RiseText } from "./RiseText";
import s from "./before.module.css";

/*
 * "Mas antes", ponte para o Family Day, como no vídeo da Casa Brasília:
 * tela vinho com a estampa ondulada; o casal de formandos entra e dança; um
 * círculo atrás deles cresce com a rolagem (--p) até cobrir a tela de pêssego,
 * e o casal aparece de roupa formal (data-after). Sem movimento: o casal de beca,
 * parado, sobre o vinho.
 */
export function BeforeScene() {
  return (
    <div className={s.stage} data-play>
      <span className={s.waves} aria-hidden="true" />
      <span className={s.circle} aria-hidden="true" />
      <RiseText text="Mas **antes**" as="h2" className={s.title} />
      <div className={s.couple}>
        <Graduates variant="beca" className={s.gowns} poseClass={{ a: s.poseA, b: s.poseB }} />
        <Graduates variant="formal" className={s.formal} poseClass={{ a: s.poseA, b: s.poseB }} />
      </div>
    </div>
  );
}
