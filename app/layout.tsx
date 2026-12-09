import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "ArtukPay | Yönetim Paneli",
  description: "ArtukPay finans ve işlem yönetim paneli",
  applicationName: "ArtukPay",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "ArtukPay" }
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1, viewportFit: "cover", themeColor: "#090c13" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tr"><body>{children}</body></html>;
}