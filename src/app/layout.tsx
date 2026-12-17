import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ClientProviders } from "@/components/ClientProviders";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SI-UKP & ASN Document Vault",
  description: "Portal Layanan Usul Kenaikan Pangkat & Arsip Digital Kepegawaian Daerah",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={plusJakarta.className}>
      <body className="bg-[#f6f6f9] min-h-[100dvh] text-[#1e1b29] antialiased">
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
