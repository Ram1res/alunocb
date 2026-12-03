import Link from "next/link";
import { DemoTag } from "@/components/DemoBanner";
import { Logo } from "@/components/ui/Logo";
import s from "./public.module.css";

/**
 * Cabeçalho das páginas públicas de texto (privacidade e termos).
 */
export function PublicHeader() {
  return (
    <header className={s.header}>
      <Link href="/" className={s.brand} aria-label="Área do Aluno, Casa Brasília: início">
        <Logo variant="mark" width={44} label={null} />
        <span className={s.brandText}>Área do Aluno</span>
      </Link>
      <DemoTag className={s.demo} />
      <nav className={s.headerNav} aria-label="Conta">
        <Link href="/entrar" className={s.headerLink}>Entrar</Link>
        <Link href="/cadastro" className={s.headerCta}>Criar conta</Link>
      </nav>
    </header>
  );
}
