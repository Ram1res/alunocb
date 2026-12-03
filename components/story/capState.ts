/**
 * Estado do capelo compartilhado entre a rolagem (StoryMotion) e o canvas 3D.
 * x e y vão de -1 a 1 (bordas da tela); s é a escala relativa; r* em radianos.
 * O canvas só desenha quando algo muda: quem altera o estado chama `capBridge.invalidate()`.
 */
export const cap = {
  x: 0,
  y: 0,
  s: 0.5,
  rx: 0.42,
  ry: 0,
  rz: 0,
  /** Giro sozinho, em radianos por segundo (lento). */
  spin: 0.32,
  /** Cores: capelo preto com borla laranja (o laranja de detalhe do vídeo, só aqui). */
  board: "#2b2421",
  tassel: "#e8832a",
  /** Velocidade da rolagem (px/s), usada pela mola da borla. */
  velocity: 0,
};

/** Posição do ponteiro de -1 a 1 (o capelo vira um pouco na direção dele). */
export const pointer = { x: 0, y: 0 };

export const capBridge: { invalidate: () => void } = { invalidate: () => {} };
