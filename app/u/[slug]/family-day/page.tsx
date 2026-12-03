import type { Metadata } from "next";
import Image from "next/image";
import { BookingPanel, type SlotView } from "@/components/app/BookingPanel";
import a from "@/components/app/app.module.css";
import s from "@/components/app/pages.module.css";
import { loadUniversity } from "@/lib/context";
import { data } from "@/lib/data";
import { formatDate, formatDateLong, formatWeekday } from "@/lib/format";

export const metadata: Metadata = { title: "Family Day" };

const how = [
  // TODO(texto): revisar com a equipe como o dia funciona.
  "Escolha um dia e um horário com vagas.",
  "Leve a sua família no dia e no horário reservados.",
  "Precisa mudar? Remarque ou cancele por aqui.",
];

export default async function FamilyDay({ params }: PageProps<"/u/[slug]/family-day">) {
  const { slug } = await params;
  const ctx = await loadUniversity(slug);
  if (!ctx.ok) return null;
  const [slots, booking] = await Promise.all([data.bookings.listSlots(slug), data.bookings.getActiveForStudent(ctx.student.id)]);

  const views: SlotView[] = slots
    .sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time))
    .map((x) => ({ id: x.id, date: x.date, time: x.time, remaining: x.remaining, dayLabel: formatDate(x.date, { day: "numeric", month: "long" }), weekday: formatWeekday(x.date) }));

  return (
    <div className={a.page}>
      <header className={s.fdHero} data-palette="terracota">
        <div className={s.fdHeroText}>
          <h1 className={s.fdHeroTitle}>Family Day</h1>
          <p className={s.fdHeroLead}>
            O dia em que a <span className="serif">família</span> do formando faz fotos.
          </p>
          <ol className={s.how}>
            {how.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
        <div className={s.fdHeroPhoto}>
          {/* Foto real enviada pelo dono do projeto (formanda com a família). */}
          <Image src="/fotos/family-day-familia-larga.jpg" alt="Formanda de beca e capelo com os pais e dois gatos, também de capelo, numa foto de estúdio." fill sizes="(max-width: 899px) 100vw, 40vw" quality={80} preload />
        </div>
      </header>

      <section className={s.bookingSection} aria-labelledby="agendar">
        <h2 id="agendar" className={a.h2}>Agendamento</h2>
        <BookingPanel
          slug={slug}
          slots={views}
          canBook={ctx.student.status === "confirmed"}
          current={booking ? { id: booking.id, slotId: booking.slotId, date: booking.slot.date, label: `${formatDateLong(booking.slot.date)}, às ${booking.slot.time}` } : null}
        />
      </section>
    </div>
  );
}
