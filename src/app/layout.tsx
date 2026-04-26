import type { Metadata } from "next";
import { isFilled } from "@prismicio/client";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import HUDNavigation from "@/component/HUDNavigation";
import SiteFooter from "@/component/SiteFooter";
import { createClient } from "@/prismicio";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Nomad Flight Lab | SYSTEM_ARCHIVE",
  description: "Modular Techwear Attachment System",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const client = createClient();
  const secondpages = await client.getAllByType("secondpage");
  const navLinks = secondpages
    .filter((doc) => Boolean(doc.uid))
    .map((doc) => {
      const uid = doc.uid as string;
      const title = isFilled.keyText(doc.data.meta_title)
        ? doc.data.meta_title
        : uid.replace(/-/g, " ");
      return {
        href: `/${uid}`,
        label: title.toUpperCase(),
      };
    });

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} flex min-h-dvh flex-col antialiased`}
      >
        <HUDNavigation navLinks={navLinks} />
        <main className="flex-1 pt-20">{children}</main>
        <SiteFooter navLinks={navLinks} />
      </body>
    </html>
  );
}
