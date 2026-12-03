/**
 * Cores de cada trecho da página de entrada: a paleta do vídeo da Casa Brasília
 * (pêssego, terracota e vinho). A tela inteira tem uma cor por vez: quando um
 * trecho cruza o meio da tela, fundo e texto viram juntos (400 ms, no CSS).
 * Contraste: terracota × pêssego 4,5:1 (AA no limite: nada de texto fino pequeno);
 * vinho × pêssego 9,2:1.
 */
export const C = {
  pessego: "#ffd9b6",
  terracota: "#a44728",
  vinho: "#631c21",
} as const;

export type SceneColor = { bg: string; fg: string };

const terracota: SceneColor = { bg: C.terracota, fg: C.pessego };
const pessego: SceneColor = { bg: C.pessego, fg: C.terracota };
const vinho: SceneColor = { bg: C.vinho, fg: C.pessego };

export const SCENE_COLORS = {
  abertura: terracota,
  /* "Sua formatura está chegando": começa terracota e vira pêssego quando o capelo passa do meio */
  formatura: terracota,
  "formatura-depois": pessego,
  conversa: pessego,
  /* "Marque no seu calendário": pêssego; vira terracota na metade, com as datas */
  calendario: pessego,
  "calendario-datas": terracota,
  /* "Mas antes": vinho; o círculo cresce e a tela vira pêssego */
  "mas-antes": vinho,
  "mas-antes-depois": pessego,
  "family-day": pessego,
  "servicos-claro": pessego,
  "servicos-laranja": terracota,
  historia: pessego,
  entrar: vinho,
} satisfies Record<string, SceneColor>;

export type SceneColorId = keyof typeof SCENE_COLORS;

/** Aplica as cores de um trecho na raiz; a transição está no CSS (tokens.css). */
export function applySceneColors(id: SceneColorId, root: HTMLElement = document.documentElement) {
  const c = SCENE_COLORS[id];
  root.style.setProperty("--bg", c.bg);
  root.style.setProperty("--fg", c.fg);
  root.dataset.scene = id;
}
