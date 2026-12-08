import type { Metadata, Viewport } from "next";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n";
import { UserProvider } from "@/lib/user-context";
import Header from "@/components/Header";
import MobileBottomNav from "@/components/MobileBottomNav";

export const metadata: Metadata = {
  title: "BimaPortal - Smart Insurance & Commission Platform",
  description: "B2B & B2C Zero-Cost Hybrid Insurance Comparison & Agent Commission Platform",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#0071E3",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen flex flex-col bg-[#F5F5F7] text-[#1D1D1F] pb-24 md:pb-0 relative selection:bg-sky-500/20 selection:text-sky-900">
        {/* Apple Atmospheric Mesh Flares */}
        <div className="apple-bg-mesh" />
        
        <LanguageProvider>
          <UserProvider>
            <div className="relative z-10 flex flex-col min-h-screen">
              <Header />
              <main className="flex-1">{children}</main>
              <MobileBottomNav />
            </div>
          </UserProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
