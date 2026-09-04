import type { Metadata } from "next";
import { Roboto, Yeseva_One } from "next/font/google";
import "./globals.css";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-roboto",
  display: "swap",
});

const yesevaOne = Yeseva_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-yeseva",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TheMineArch — Interior & Architecture Studio",
  description:
    "TheMineArch Architecture and Interior Design Studio. Premium portfolio showcasing luxury interior design, architecture, landscape, and building projects.",
  openGraph: {
    title: "TheMineArch — Interior & Architecture Studio",
    description:
      "TheMineArch Architecture and Interior Design Studio. Premium portfolio showcasing luxury interior design projects.",
    type: "website",
    locale: "en_US",
    siteName: "TheMineArch",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${roboto.variable} ${yesevaOne.variable}`}>
      <body style={{ fontFamily: "var(--font-roboto, 'Roboto', sans-serif)" }}>
        {children}
      </body>
    </html>
  );
}
