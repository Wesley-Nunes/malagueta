import type { ReactNode } from "react";

import type { Metadata } from "next";
import { Inter, Montserrat, Solway } from "next/font/google";

import "./styles/normalize.css";
import "./styles/globals.css";

const solway = Solway({
  weight: ["400"],
  subsets: ["latin"],
  variable: "--font-solway",
  display: "swap",
});

const montserrat = Montserrat({
  weight: ["300"],
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

const inter = Inter({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "malagueta",
    template: "%s · malagueta",
  },
  description: "Turn recipes into an executable cooking plan for a meal.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${solway.variable} ${montserrat.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-app text-ink">{children}</body>
    </html>
  );
}
