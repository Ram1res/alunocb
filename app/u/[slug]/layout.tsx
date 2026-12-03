import { AppHeader } from "@/components/app/AppHeader";
import { AppShell } from "@/components/app/AppShell";
import { NoAccess } from "@/components/app/NoAccess";
import { DemoTag } from "@/components/DemoBanner";
import s from "@/components/app/app.module.css";
import { loadUniversity } from "@/lib/context";

export default async function UniversityLayout({ children, params }: LayoutProps<"/u/[slug]">) {
  const { slug } = await params;
  const ctx = await loadUniversity(slug);
  if (!ctx.ok)
    return (
      <AppShell>
        <NoAccess ownSlug={ctx.ownSlug} />
      </AppShell>
    );
  return (
    <AppShell>
      <AppHeader student={ctx.student} university={ctx.university} />
      <main id="conteudo" className="app-main">
        <p className={s.demoRow}>
          <DemoTag />
        </p>
        {children}
      </main>
    </AppShell>
  );
}
