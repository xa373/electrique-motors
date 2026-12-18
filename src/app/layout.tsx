import type { Metadata } from "next";
import { Anton, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const anton = Anton({
  weight: "400",
  variable: "--font-anton",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title:
    "électrique motors — Fat bikes, VTTAE, cargo, e-bikes pliants & accessoires",
  description:
    "Boutique d'e-mobilité électrique motors : fat bikes tout-terrain, VTTAE, cargo longtail, e-bikes urbains et pliants — vélos EPAC, assistance coupée à 25 km/h, aucun permis ni immatriculation requis. Motos, dirt bikes et snow scooters vendus comme véhicules hors route (usage privé). Prix TTC TVA incluse, livraison Europe 48–72 h, garantie légale 2 ans.",
  keywords: [
    "fat bike électrique 250W",
    "VTTAE tout-suspendu",
    "vélo cargo électrique longtail",
    "e-bike assistance 25 km/h",
    "vélo pliant électrique",
    "mini vélo pliant 16 pouces",
    "clignotant vélo USB-C",
    "lunettes connectées caméra",
    "ANIIOKI A8 Pro Max",
    "ENGWE X26",
    "livraison Europe",
  ],
  authors: [{ name: "électrique motors" }],
  openGraph: {
    title:
      "électrique motors — Fat bikes, VTTAE, cargo, pliants & accessoires",
    description:
      "Fat bikes tout-terrain, VTTAE, cargo longtail, e-bikes urbains et pliants — EPAC 25 km/h, aucun permis requis. Motos, dirt bikes et snow scooters hors route (usage privé). Prix TTC, livraison Europe 48–72 h, garantie légale 2 ans.",
    siteName: "électrique motors",
    type: "website",
    locale: "fr_FR",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body
        className={`${anton.variable} ${spaceGrotesk.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
