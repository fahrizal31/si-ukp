import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";
import { ClientProviders } from "@/components/ClientProviders";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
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
    <html lang="id" className={dmSans.className}>
      <body className="bg-[#f1f1f3] min-h-[100dvh] text-[#232327] antialiased">
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
