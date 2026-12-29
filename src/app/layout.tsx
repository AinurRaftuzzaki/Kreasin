import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { Navbar } from "@/components/layout/Navbar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Kreasin — E-Commerce Produk Kustom",
    template: "%s | Kreasin",
  },
  description:
    "Platform e-commerce untuk mendesain dan memesan kaos, tote bag, dan mug kustom dengan preview langsung.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-zinc-50 text-zinc-900">
        <Suspense
          fallback={
            <header className="h-16 border-b border-zinc-200 bg-white" />
          }
        >
          <Navbar />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
