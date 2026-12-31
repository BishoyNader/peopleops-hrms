import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "ClearCrew — Clear people. Clear pay.", description: "ClearCrew — Clear people. Clear pay. Modern Arabic/English-ready HRMS for SMB and MENA teams", manifest: "/manifest.webmanifest", icons: { icon: "/icon.svg", apple: "/icon.svg" }, appleWebApp: { capable: true, title: "ClearCrew", statusBarStyle: "default" } };
export const viewport: Viewport = { themeColor: "#0b2e27" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
