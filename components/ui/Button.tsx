import Link, { type LinkProps } from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { IconSeta } from "./icons";
import s from "./ui.module.css";

type Variant = "primary" | "secondary" | "light" | "ghost" | "scene" | "sceneGhost";
type Common = { variant?: Variant; small?: boolean; block?: boolean; arrow?: boolean; children: ReactNode; className?: string };

function classes({ variant = "primary", small, block, className }: Common) {
  return cx(s.button, s[variant], small && s.small, block && s.block, className);
}

/** Botão de ação. Use `ButtonLink` quando o destino for outra página. */
export function Button({ variant, small, block, arrow, children, className, ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={classes({ variant, small, block, className, children })} {...rest}>
      {children}
      {arrow && <IconSeta />}
    </button>
  );
}

export function ButtonLink({ variant, small, block, arrow, children, className, ...rest }: Common & LinkProps & { "aria-current"?: "page" }) {
  return (
    <Link className={classes({ variant, small, block, className, children })} {...rest}>
      {children}
      {arrow && <IconSeta />}
    </Link>
  );
}
