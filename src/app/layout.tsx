import type { Metadata, Viewport } from "next";
import { DM_Mono, DM_Sans, Fraunces, Space_Grotesk } from "next/font/google";
import { MotionRoot } from "@/components/MotionBits";
import "./globals.css";

const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"], weight: ["400", "500", "700"] });
const mono = DM_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "500"] });
const serif = Fraunces({ variable: "--font-serif", subsets: ["latin"], weight: ["400", "600"], style: ["normal", "italic"] });
const sans = DM_Sans({ variable: "--font-sans", subsets: ["latin"], weight: ["400", "500", "700"] });

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://which-me.vercel.app";
const TITLE = "Which Me? What kind of hiring manager are you?";
const DESCRIPTION =
  "A 30-second hiring task, then a developer portfolio. Two designs are competing in a live Flagsmith A/B test, and you are part of it.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, siteName: "Which Me?", type: "website", url: "/" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#efeee8" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${grotesk.variable} ${mono.variable} ${serif.variable} ${sans.variable} h-full antialiased`}>
      <body className="min-h-full">
        <MotionRoot>{children}</MotionRoot>
      </body>
    </html>
  );
}
