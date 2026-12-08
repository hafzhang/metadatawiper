import type { Metadata, Viewport } from "next";
import SiteFooter from "@/components/SiteFooter";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://metadatawiper.com"),
  title: {
    default: "Remove Metadata from Image — Free, No Upload",
    template: "%s | MetadataWiper",
  },
  description:
    "Inspect and remove EXIF, GPS, XMP, document properties and C2PA manifests from images, PDFs and videos. Everything runs in your browser — nothing is uploaded.",
  applicationName: "MetadataWiper",
  authors: [{ name: "MetadataWiper" }],
  openGraph: {
    type: "website",
    siteName: "MetadataWiper",
    title: "Remove Metadata from Image — Free, No Upload",
    description:
      "See the GPS coordinates, camera serial number and AI provenance hidden inside your files — then erase them. Everything runs on your device.",
    url: "/",
    images: [{ url: "/og.svg", width: 1200, height: 630, alt: "MetadataWiper" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Remove Metadata from Image — Free, No Upload",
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
