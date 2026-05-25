import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Daily Word Categories",
  description: "A daily 16-word category puzzle."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
