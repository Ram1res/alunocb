"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Moldura da área logada: um produto da Casa Brasília (fundo branco, vinho e
 * terracota). A universidade do aluno só define pequenos toques (data-uni → --u
 * e o logo), em globals.css.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const uni = usePathname().split("/")[2] ?? "";

  // O fundo além da página (ao rolar além do fim) também fica branco.
  useEffect(() => {
    document.documentElement.dataset.app = "";
    return () => {
      delete document.documentElement.dataset.app;
    };
  }, []);

  return (
    <div className="app-shell" data-uni={uni}>
      {children}
    </div>
  );
}
