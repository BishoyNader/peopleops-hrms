import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "PeopleOps HRMS", description: "Modern Arabic/English-ready HRMS for SMB and MENA teams" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
