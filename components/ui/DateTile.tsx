import { cx } from "@/lib/cx";
import { formatDate } from "@/lib/format";
import s from "./dateTile.module.css";

/**
 * Cartão de data dos vídeos da Casa Brasília: rótulo pequeno em cima, o dia
 * grande e o mês numa pílula. Usa a cor do texto do trecho (currentColor).
 * Só a face: quem usa decide se é um item de lista, um botão etc.
 */
export function DateTile({ date, label, className, size = "md" }: { date: string; label?: string; className?: string; size?: "sm" | "md" }) {
  const day = formatDate(date, { day: "2-digit" });
  const month = formatDate(date, { month: "short" }).replace(".", "");
  return (
    <span className={cx(s.tile, size === "sm" && s.sm, className)}>
      {label && <span className={s.label}>{label}</span>}
      <span className={s.day}>{day}</span>
      <span className={s.month}>{month}</span>
    </span>
  );
}
