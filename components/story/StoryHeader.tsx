"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import s from "./story.module.css";

/**
 * Menu da página de entrada, como o do site da Casa Brasília: um retângulo de
 * cantos arredondados, solto das bordas, que só desce depois da abertura e
 * troca de cor junto com a tela (fundo na cor do texto, letras na cor do fundo).
 */
export function StoryHeader() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.85);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <header className={s.pill} data-visible={visible || undefined} inert={!visible} onFocus={() => setVisible(true)}>
      <Link href="/" className={s.pillBrand} aria-label="Área do Aluno, Casa Brasília: início">
        <Logo variant="mark" width={36} label={null} />
        <span className={s.pillLabel}>Área do aluno</span>
      </Link>
      <nav className={s.pillNav} aria-label="Conta">
        <Link href="/entrar">Entrar</Link>
        <Link href="/cadastro" className={s.pillCta}>
          <span>Criar conta</span>
        </Link>
      </nav>
    </header>
  );
}
