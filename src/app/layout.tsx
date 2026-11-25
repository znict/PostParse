import type { Metadata, Viewport } from "next";
import manifest from "./manifest";
import "./globals.css";
import { SiteFooter } from "@/components/postparse/site-shell";
import { SiteHeader } from "@/components/postparse/site-header";
import { InstallPrompt } from "@/components/postparse/install-prompt";

export const metadata: Metadata = {
  title: "PostParse",
  description: "Snap any bill. Decode it in seconds.",
  appleWebApp: { capable: true, title: "PostParse", statusBarStyle: "default" },
  icons: { apple: "/icons/postparse-192.png" },
};
export const viewport: Viewport = { themeColor: manifest().theme_color };

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:p-4">
          Skip to content
        </a>
        <SiteHeader />
        <div id="main" className="flex-1">
          {children}
        </div>
        <SiteFooter />
        <InstallPrompt />
      </body>
    </html>
  );
}
