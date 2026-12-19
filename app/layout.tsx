import type { Metadata, Viewport } from "next";
import { profile } from "@/data/profile";
import { themeInitScript } from "@/data/theme";
import { AppAnalytics } from "@/components/app-analytics";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "JJ Lowery — Systems Analyst & Business Systems Analyst",
    template: "%s | JJ Lowery",
  },
  description: profile.description,
  authors: [{ name: profile.name }],
  creator: profile.name,
  applicationName: "JJ Lowery Portfolio",
  openGraph: {
    title: "JJ Lowery — Systems analysis & software development",
    description: profile.description,
    type: "website",
    locale: "en_US",
    siteName: "JJ Lowery",
  },
  twitter: {
    card: "summary",
    title: "JJ Lowery — Systems Analyst",
    description: profile.description,
  },
  // Successful production pages are indexable by default. Missing pages
  // receive Next's noindex without a conflicting inherited index directive.
  robots: process.env.VERCEL_ENV === "production"
    ? undefined
    : { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#111315",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        {children}
        <AppAnalytics />
      </body>
    </html>
  );
}
