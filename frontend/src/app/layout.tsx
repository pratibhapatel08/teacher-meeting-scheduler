import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  ),
  title: {
    default: "Teacher Meeting Scheduler",
    template: "%s | Teacher Meeting Scheduler",
  },
  description:
    "Enterprise meeting scheduler for teachers to manage interviews, attendance, and candidate workflows.",
  applicationName: "Teacher Meeting Scheduler",
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    title: "Teacher Meeting Scheduler",
    description:
      "Schedule meetings, track attendance, and manage candidates in one dashboard.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-(--app-bg) text-(--app-fg)`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-(--primary) focus:px-3 focus:py-2 focus:text-(--primary-fg)"
        >
          Skip to main content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
