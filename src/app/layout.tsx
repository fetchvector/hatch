import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "hatch - Simple, Modern File Uploading",
  description: "Clean and modern file uploading service with drag-and-drop support. Upload multiple files quickly and securely.",
  keywords: ["file upload", "drag and drop", "file sharing", "cloud storage", "hatch"],
  authors: [{ name: "hatch team" }],
  openGraph: {
    title: "hatch - Simple File Uploading",
    description: "Clean and modern file uploading service with drag-and-drop support",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "hatch - Simple File Uploading",
    description: "Clean and modern file uploading service with drag-and-drop support",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
