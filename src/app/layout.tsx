import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "N&L Locações | Sistema Integrado de Gestão", template: "%s | N&L Locações" },
  description: "Painel demonstrativo de gestão de máquinas pesadas da N&L Locações.",
  robots: { index: false, follow: false },
};

// Aplica a preferência antes da primeira pintura. Apenas o atributo do html varia.
const themeInit = `try {
  if (localStorage.getItem("nl-theme") === "dark") document.documentElement.dataset.theme = "dark";
} catch {}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={geist.className} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeInit }} /></head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
