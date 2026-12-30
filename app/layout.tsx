import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "PeopleOps HRMS", description: "Modern Arabic/English-ready HRMS for SMB and MENA teams", manifest: "/manifest.webmanifest", icons: { icon: "/icon.svg", apple: "/icon.svg" }, appleWebApp: { capable: true, title: "PeopleOps", statusBarStyle: "default" } };
export const viewport: Viewport = { themeColor: "#0b1f3a" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
