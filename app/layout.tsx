import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Sijna — HR, in order.", description: "Sijna — HR, in order. Modern Arabic/English-ready HRMS for SMB and MENA teams", manifest: "/manifest.webmanifest", icons: { icon: "/icon.svg", apple: "/icon.svg" }, appleWebApp: { capable: true, title: "Sijna", statusBarStyle: "default" } };
export const viewport: Viewport = { themeColor: "#0b2e27" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
