import type { Metadata } from "next";
import { PublicFooter } from "@/components/public/PublicFooter";
import { PublicHeader } from "@/components/public/PublicHeader";
import s from "@/components/public/legal.module.css";

export const metadata: Metadata = { title: "Política de privacidade" };

export default function Page() {
  return (
    <>
      <PublicHeader />
      <main id="conteudo" className={s.legal}>
        <h1>Política de privacidade</h1>
        {/* TODO(texto jurídico): redigir com advogado. Não escrever texto jurídico sem revisão. */}
        <p>Texto em elaboração. Esta página vai receber o texto revisado pela assessoria jurídica da Casa Brasília.</p>
      </main>
      <PublicFooter />
    </>
  );
}
