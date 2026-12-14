import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-montserrat",
  display: "swap",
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
    <html lang="es" className={montserrat.variable}>
      <body className="font-sans antialiased bg-[#f8f9fa] text-[#202124]">
        {children}
      </body>
    </html>
  );
}
