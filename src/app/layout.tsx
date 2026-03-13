import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EjendomsSaaS – Professionelle ejendomsrapporter",
  description:
    "Træk automatisk data fra BBR, OIS og Tinglysning og præsenter ejendomsoplysninger professionelt for dine kunder.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="da">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans">{children}</body>
    </html>
  );
}
