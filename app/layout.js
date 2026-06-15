import "./globals.css";
import { Fraunces, Inter, Space_Mono } from "next/font/google";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

export const metadata = {
  title: "Arteasu · Estudio de arte y acabados",
  description:
    "Estudio de arte profesional: murales a medida, restauración y acabados artesanales. Pide presupuesto y sigue tu proyecto.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://arteasu.eu"),
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${fraunces.variable} ${inter.variable} ${spaceMono.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
