import type { Metadata } from "next";
import "./globals.css";

import { Providers } from "./Providers";

export const metadata: Metadata = {
  title: "YLX-Biddy | VIT Marketplace",
  description: "Student-first campus marketplace for buying, renting, and live bidding.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased bg-background text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
