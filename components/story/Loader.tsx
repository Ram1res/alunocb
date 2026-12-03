import s from "./story.module.css";

/**
 * Tela de carregamento da entrada: "Espaço Aluno" sobre a grade de linhas da
 * Casa Brasília, com uma barra. Fica até fontes, página e capelo 3D estarem
 * prontos (StoryMotion), no máximo alguns segundos. Aparece a cada carregamento
 * da página (vindo do site da Casa Brasília ou não), continuando a tela que o
 * site principal mostra ao clicar em "Área do aluno".
 * Sem JavaScript ela não aparece; se o JavaScript falhar, some sozinha.
 */
export function Loader() {
  return (
    <>
      <noscript>
        <style>{"[data-loader]{display:none!important}"}</style>
      </noscript>
      <div className={s.loader} data-loader role="status" aria-label="Carregando a área do aluno">
        <div className={s.loaderGrid} aria-hidden="true" />
        <div className={s.loaderInner} aria-hidden="true">
          <p className={s.loaderWord}>Espaço Aluno</p>
          <span className={s.loaderBar} />
        </div>
      </div>
    </>
  );
}
