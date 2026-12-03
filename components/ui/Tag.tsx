import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import s from "./ui.module.css";

export function Tag({ children, solid, className }: { children: ReactNode; solid?: boolean; className?: string }) {
  return <span className={cx(s.tag, solid && s.tagSolid, className)}>{children}</span>;
}
