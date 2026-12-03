import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { IconCheck, IconFixado, IconRelogio } from "./icons";
import s from "./ui.module.css";

type Tone = "info" | "success" | "warning";
const icons = { info: IconFixado, success: IconCheck, warning: IconRelogio };
const tones = { info: s.alertInfo, success: s.alertSuccess, warning: s.alertWarning };

/** Aviso em linha. `live` anuncia a mudança para leitores de tela. */
export function Alert({ tone = "info", live, children, className }: { tone?: Tone; live?: boolean; children: ReactNode; className?: string }) {
  const Icon = icons[tone];
  return (
    <div className={cx(s.alert, tones[tone], className)} role={live ? (tone === "warning" ? "alert" : "status") : undefined}>
      <Icon />
      <div>{children}</div>
    </div>
  );
}
