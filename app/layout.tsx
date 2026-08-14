import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DompetKKN12Ku - Neobrutalism Financial Dashboard",
  description: "Sistem Keuangan Neobrutalisme KKN 12 - Dashboard Manajemen Transaksi & Anggaran",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="light">
      <head>
        <Script
          src="https://unpkg.com/@phosphor-icons/web"
          strategy="beforeInteractive"
        />
      </head>
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} bg-neo-bg dark:bg-neo-darkbg text-black dark:text-white font-sans antialiased min-h-screen p-3 sm:p-6 lg:p-8 selection:bg-neo-yellow selection:text-black`}
      >
        {children}
      </body>
    </html>
  );
}
