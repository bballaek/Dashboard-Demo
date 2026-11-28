import type { ReactNode } from "react";
import type { Viewport } from "next";
import { Inter, Anuphan } from "next/font/google";
import { ThemeProvider, themeScript } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const anuphan = Anuphan({ variable: "--font-anuphan", subsets: ["latin", "thai"], display: "swap" });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

export const metadata = { title: "AI & Robotics Workspace", description: "Workspace for AI & Robotics" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={cn(inter.variable, anuphan.variable)} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
