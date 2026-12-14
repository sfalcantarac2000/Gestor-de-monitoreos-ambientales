import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="es">
      <body className="font-sans antialiased bg-[#f8f9fa] text-[#202124]">
        {children}
      </body>
    </html>
  );
}
