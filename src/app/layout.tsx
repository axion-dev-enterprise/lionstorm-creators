import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LionStorm Creators — Clipes, Validação via API e Pagamento por CPM",
  description:
    "Programa oficial de criadores da comunidade LionStorm. Insira a animação oficial no final do vídeo, valide links de TikTok, Instagram Reels e YouTube via API e receba por CPM (R$ 0,10 Iniciante, R$ 0,20 Intermediário, R$ 0,50 Avançado a cada 1.000 views).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-[100dvh] bg-obsidian-950 font-sans text-slate-100 antialiased selection:bg-storm-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
