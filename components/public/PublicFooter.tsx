import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { MAIN_SITE_URL } from "@/lib/site";
import s from "./public.module.css";

export function PublicFooter() {
  return (
    <footer className={s.footer}>
      <Logo variant="full" width={150} />
      <nav className={s.footerNav} aria-label="Rodapé">
        {MAIN_SITE_URL && <a href={MAIN_SITE_URL}>Voltar ao site da Casa Brasília</a>}
        <Link href="/privacidade">Política de privacidade</Link>
        <Link href="/termos">Termos de uso</Link>
      </nav>
      <p className={s.footerNote}>Casa Brasília Eventos: eventos, assessoria e cerimonial.</p>
    </footer>
  );
}
