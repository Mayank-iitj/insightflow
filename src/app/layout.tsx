import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import AuthProvider from "@/components/session-provider";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "InsightFlow AI — GPU-Powered Decision Intelligence Platform",
  description: "Transform millions of records into actionable decisions in seconds. AI-powered analytics accelerated by NVIDIA GPUs and Google Cloud.",
  keywords: "AI analytics, GPU acceleration, NVIDIA RAPIDS, BigQuery, decision intelligence, data platform",
  openGraph: {
    title: "InsightFlow AI",
    description: "GPU-Powered Decision Intelligence Platform",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body className="antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
