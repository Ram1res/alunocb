import s from "./DemoBanner.module.css";

/**
 * Etiqueta pequena "Dados de demonstração", na cor da página (substitui a faixa
 * escura do topo). Remover junto com os dados simulados quando o back-end real entrar.
 */
export function DemoTag({ className }: { className?: string }) {
  return (
    <span className={className ? `${s.tag} ${className}` : s.tag} title="Cadastros e agendamentos são simulados e somem quando o servidor reinicia.">
      Dados de demonstração
    </span>
  );
}
