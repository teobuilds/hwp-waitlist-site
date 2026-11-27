import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/components/Providers";
import { Analytics } from "@vercel/analytics/next";

// Render per request so the sale prices and banner switch off on time
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hoop With Prezence",
  description: "Train with intention. Hoop With Prezence.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased bg-white">
        <Providers serverNow={Date.now()}>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
