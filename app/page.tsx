import type { Metadata } from "next";
import { PublicFooter } from "@/components/public/PublicFooter";
import { Loader } from "@/components/story/Loader";
import { Story } from "@/components/story/Story";
import { StoryHeader } from "@/components/story/StoryHeader";
import s from "@/components/story/story.module.css";

export const metadata: Metadata = {
  title: { absolute: "Área do Aluno | Casa Brasília Eventos" },
  // Única página indexável da Área do Aluno.
  robots: { index: true, follow: true },
};

export default function Entrada() {
  return (
    <>
      <Loader />
      {/* Sem menu na abertura; ele desce depois, como no site da Casa Brasília */}
      <StoryHeader />
      <main id="conteudo">
        <Story />
      </main>
      <div className={s.storyFooter}>
        <PublicFooter />
      </div>
    </>
  );
}
