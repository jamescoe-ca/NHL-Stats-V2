import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NHL Stats",
  description: "A live dashboard for NHL player statistics and league context."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
