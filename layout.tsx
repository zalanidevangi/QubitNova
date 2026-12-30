import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "QuantumLab — Virtual Quantum Computer Simulator",
    template: "%s · QuantumLab",
  },
  description:
    "Design virtual quantum computers, build circuits with drag and drop, and run exact statevector simulations with Bloch spheres, amplitudes and real Shor, Grover and teleportation algorithms.",
  applicationName: "QuantumLab",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "QuantumLab" },
  icons: {
    icon: [{ url: "/brand/icon-512.png", sizes: "512x512", type: "image/png" }],
    apple: [{ url: "/brand/icon-512.png", sizes: "512x512" }],
  },
  openGraph: {
    title: "QuantumLab — Virtual Quantum Computer Simulator",
    description:
      "A real statevector quantum simulator: design quantum computers, build circuits, and run Shor, Grover and teleportation with exact mathematics.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#04050d",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-dvh text-slate-100 antialiased selection:bg-cyan-400/30">{children}</body>
    </html>
  );
}
