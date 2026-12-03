import type { CSSProperties } from "react";
import s from "./rise.module.css";

/**
 * Texto curto que aparece palavra por palavra, como nos vídeos da Casa Brasília:
 * cada palavra sobe um pouco enquanto aparece. A palavra entre **asteriscos**
 * fica em negrito. Toca uma vez quando entra na tela (StoryMotion marca data-in);
 * sem movimento, aparece pronto. O leitor de tela lê a frase inteira de uma vez.
 */
export function RiseText({ text, as: Tag = "p", className, delay = 0 }: { text: string; as?: "p" | "h2" | "h3"; className?: string; delay?: number }) {
  const words = text.split(/\s+/).filter(Boolean);
  const plain = text.replaceAll("**", "");
  return (
    <Tag className={className ? `${s.rise} ${className}` : s.rise} data-rise style={{ "--d": `${delay}ms` } as CSSProperties}>
      <span className="sr-only">{plain}</span>
      <span aria-hidden="true">
        {words.map((w, i) => {
          const strong = w.startsWith("**") && w.endsWith("**");
          return (
            <span key={i}>
              <span className={strong ? `${s.word} ${s.strong}` : s.word} style={{ "--i": i } as CSSProperties}>
                {strong ? w.slice(2, -2) : w}
              </span>
              {i < words.length - 1 ? " " : null}
            </span>
          );
        })}
      </span>
    </Tag>
  );
}
