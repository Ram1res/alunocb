"use client";

import { useEffect, useState } from "react";
import s from "./countdown.module.css";

/** Um dígito como contador mecânico: uma fita de 0 a 9 que rola até o número. */
function Digit({ n }: { n: number }) {
  return (
    <span className={s.digit}>
      <span className={s.strip} style={{ transform: `translateY(${-n * 10}%)` }}>
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i}>{i}</span>
        ))}
      </span>
    </span>
  );
}

function Unit({ value, label, pad = 2 }: { value: number; label: string; pad?: number }) {
  const digits = String(Math.max(0, value)).padStart(pad, "0").split("").map(Number);
  return (
    <span className={s.unit}>
      <span className={s.digits}>
        {digits.map((d, i) => (
          <Digit key={i} n={d} />
        ))}
      </span>
      <span className={s.label}>{label}</span>
    </span>
  );
}

/**
 * Contagem regressiva até o próximo Family Day. A data é de demonstração.
 * Leitores de tela recebem a data fixa (não a contagem a cada segundo).
 */
export function Countdown({ target, dateLabel }: { target: string; dateLabel: string }) {
  const end = new Date(target).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Antes de montar no navegador, mostra zeros (evita diferença entre servidor e cliente).
  const left = now === null ? 0 : Math.max(0, end - now);
  const days = Math.floor(left / 86_400_000);
  const hours = Math.floor((left % 86_400_000) / 3_600_000);
  const minutes = Math.floor((left % 3_600_000) / 60_000);
  const seconds = Math.floor((left % 60_000) / 1000);

  return (
    <div className={s.countdown}>
      <p className="sr-only">Próximo Family Day (data de demonstração): {dateLabel}.</p>
      <div className={s.row} aria-hidden="true">
        <Unit value={days} label="dias" pad={3} />
        <Unit value={hours} label="horas" />
        <Unit value={minutes} label="min" />
        <Unit value={seconds} label="seg" />
      </div>
      <p className={s.note} aria-hidden="true">
        Até {dateLabel} (data de demonstração)
      </p>
    </div>
  );
}
