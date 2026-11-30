import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import "./globals.css";
import { OfflineBootstrap } from "@/components/pwa/offline-bootstrap";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const body = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Yukihira — La gestion de restaurant, simplifiée",
    template: "%s · Yukihira",
  },
  description:
    "Yukihira : SaaS complet pour restaurants — commandes, tables & QR codes, carte, caisse, personnel, stock et site web premium.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
  appleWebApp: { capable: true, title: "Yukihira" },
};

const themeScript = `try{var t=localStorage.getItem('resto-theme')||'dark';document.documentElement.setAttribute('data-theme',t)}catch(e){document.documentElement.setAttribute('data-theme','dark')}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" data-theme="dark" className={`${display.variable} ${body.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans">
        <OfflineBootstrap />
        {children}
      </body>
    </html>
  );
}
