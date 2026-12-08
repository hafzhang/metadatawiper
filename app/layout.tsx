import type { Metadata, Viewport } from "next";
import SiteFooter from "@/components/SiteFooter";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://metadatawiper.com"),
  title: {
    default: "Remove Metadata from Image — EXIF, GPS & AI Tags",
    template: "%s | MetadataWiper",
  },
  description:
    "Inspect and remove EXIF, GPS, XMP, document properties and C2PA manifests from images, PDFs and videos. Everything runs in your browser — nothing is uploaded.",
  applicationName: "MetadataWiper",
  authors: [{ name: "MetadataWiper" }],
  keywords: [
    "remove metadata from image",
    "metadata remover",
    "exif remover",
    "remove exif data",
    "ai metadata remover",
    "c2pa remover",
    "remove metadata from pdf",
    "remove metadata from video",
  ],
  openGraph: {
    type: "website",
    siteName: "MetadataWiper",
    title: "Remove Metadata from Image — EXIF, GPS & AI Tags",
    description:
      "See the GPS coordinates, device and AI provenance hidden in your files — then erase them. 100% in your browser.",
    url: "/",
    images: [{ url: "/og.svg", width: 1200, height: 630, alt: "MetadataWiper" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Remove Metadata from Image — EXIF, GPS & AI Tags",
    description:
      "See what your file is hiding, then erase it. No upload, no account, no server.",
    images: ["/og.svg"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#08090a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
