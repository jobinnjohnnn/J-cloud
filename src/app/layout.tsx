import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "J-CLOUD — Your Database. Your Cloud.",
  description: "Private PostgreSQL control centre.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}