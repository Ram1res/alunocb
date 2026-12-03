import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/lib/cx";
import s from "./ui.module.css";

/**
 * Bloco com borda fina, sem sombra. `tone` pinta o fundo com a cor de um serviço
 * (as combinações estão em styles/tokens.css e passam no contraste AA).
 */
export function Panel({ tone, as: Tag = "div", className, children, ...rest }: { tone?: string; as?: "div" | "section" | "article" | "li"; className?: string; children: ReactNode; "aria-labelledby"?: string }) {
  const style = tone ? ({ "--panel-bg": `var(--${tone}-bg)`, "--panel-fg": `var(--${tone}-fg)`, borderColor: "transparent" } as CSSProperties) : undefined;
  return (
    <Tag className={cx(s.panel, className)} style={style} {...rest}>
      {children}
    </Tag>
  );
}
