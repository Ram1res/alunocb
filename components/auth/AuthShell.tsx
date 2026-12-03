import Link from "next/link";
import type { ReactNode } from "react";
import { Estampa } from "@/components/ui/Estampa";
import { DemoTag } from "@/components/DemoBanner";
import { Logo } from "@/components/ui/Logo";
import s from "./auth.module.css";

/** Layout de entrar e cadastro: painel da marca + formulário. */
export function AuthShell({ title, aside, tone = "vinho", children }: { title: string; aside: ReactNode; tone?: "vinho" | "verde"; children: ReactNode }) {
  return (
    <div className={s.shell}>
      <aside className={s.aside} data-tone={tone}>
        <Estampa className={s.pattern} opacity={0.22} />
        <div className={s.asideInner}>
          <Link href="/" className={s.home} aria-label="Área do Aluno, Casa Brasília: início">
            <Logo variant="mark" width={52} label={null} />
            <span>Área do Aluno</span>
          </Link>
          <div className={s.asideText}>{aside}</div>
          <DemoTag className={s.demoTag} />
        </div>
      </aside>
      <main id="conteudo" className={`${s.main} paper`}>
        <div className={s.formWrap}>
          <h1 className={s.title}>{title}</h1>
          {children}
        </div>
      </main>
    </div>
  );
}
