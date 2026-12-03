import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Área do Aluno | Casa Brasília", template: "%s | Área do Aluno · Casa Brasília" },
  description: "Family Day, fotografia, álbum, colação, baile e formatura: a área do aluno da Casa Brasília Eventos.",
  // Só a página de entrada é indexável; ela sobrescreve este valor.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#631c21",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children, modal }: Readonly<{ children: React.ReactNode; modal: React.ReactNode }>) {
  // Só as fontes usadas acima da dobra.
  preload("/fonts/Gilroy-ExtraBold.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  preload("/fonts/Gilroy-SemiBold.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });

  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body>
        <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
        {children}
        {/* Janelas por cima da página (rota interceptada: cadastro) */}
        {modal}
      </body>
    </html>
  );
}
