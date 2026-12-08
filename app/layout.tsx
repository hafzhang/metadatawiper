import type { Metadata, Viewport } from "next";
import SiteFooter from "@/components/SiteFooter";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.metadatawiper.com"),
  title: {
    default: "Remove Metadata from Image — Free, No Upload",
    template: "%s | MetadataWiper",
  },
  description:
    "Strip EXIF, GPS, camera serial, XMP and C2PA from JPG, PNG, WebP, MP4 and PDF in your browser — no upload, no account, lossless.",
  applicationName: "MetadataWiper",
  authors: [{ name: "MetadataWiper" }],
  openGraph: {
    type: "website",
    siteName: "MetadataWiper",
    title: "Remove Metadata from Image — Free, No Upload",
    description:
      "See the GPS coordinates, camera serial number and AI provenance hidden inside your files — then erase them. Everything runs on your device.",
    url: "/",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "MetadataWiper scan result: six metadata fields found in IMG_4821.jpg, erased locally with no upload",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Remove Metadata from Image — Free, No Upload",
    description:
      "See what your file is hiding, then erase it. No upload, no account, no server.",
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#fbfbfc",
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
