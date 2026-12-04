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
  title: "ÉlectriqueMotors — E-Bikes conformes aux normes européennes",
  description:
    "ÉlectriqueMotors : fat bikes, VTTAE et vélos pliants électriques certifiés CE / EN 15194. Moteurs 250 W, assistance coupée à 25 km/h, garantie 2 ans et livraison partout en Europe.",
  keywords: [
    "vélo électrique",
    "fat bike",
    "VTTAE",
    "vélo pliant électrique",
    "EN 15194",
    "CE",
    "EPAC",
    "Europe",
  ],
  authors: [{ name: "ÉlectriqueMotors" }],
  openGraph: {
    title: "ÉlectriqueMotors — Fat bikes conformes aux normes européennes",
    description:
      "Le fat bike électrique vert sauge, certifié EPAC pour l'Europe. Moteur 250 W, assistance 25 km/h, EN 15194.",
    siteName: "ÉlectriqueMotors",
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
