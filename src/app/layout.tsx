import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Roboto_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const robotoMono = Roboto_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Gestor de Monitoreos – MAC 01",
  description:
    "Visor geoespacial interactivo y evaluación de cumplimiento normativo de estaciones de monitoreo ambiental.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${plusJakarta.variable} ${robotoMono.variable}`}>
      <body className="font-sans antialiased bg-[#f8f9fa] text-[#202124]">
        {children}
      </body>
    </html>
  );
}
