import Link from "next/link";

const TOOLS = [
  { href: "/", label: "Remove metadata from image" },
  { href: "/metadata-remover/", label: "Batch metadata remover" },
  { href: "/ai-metadata-remover/", label: "AI metadata remover" },
  { href: "/remove-exif-data/", label: "Remove EXIF data" },
  { href: "/exif-remover/", label: "Lossless EXIF remover" },
  { href: "/remove-metadata-from-pdf/", label: "Remove metadata from PDF" },
  { href: "/remove-metadata-from-video/", label: "Remove metadata from video" },
];

const SITE = [
  { href: "/pricing/", label: "Pricing" },
  { href: "/about/", label: "About" },
  { href: "/privacy/", label: "Privacy" },
];

const FORMATS = [
  { label: "Remove EXIF data (JPG / JPEG)", href: "/remove-exif-data/" },
  { label: "Remove EXIF data (PNG)", href: "/remove-exif-data/" },
  { label: "Lossless EXIF remover (WebP)", href: "/exif-remover/" },
  { label: "Remove metadata from video (MP4 / MOV)", href: "/remove-metadata-from-video/" },
  { label: "Remove metadata from PDF", href: "/remove-metadata-from-pdf/" },
];

export default function SiteFooter() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr-grid">
          <div>
            <span className="brand">
              <span className="brand-mark" aria-hidden="true">
                M
              </span>
              MetadataWiper
            </span>
            <p>
              Metadata inspection and removal that runs entirely in your browser. No upload, no
              account, no server-side copy of your files.
            </p>
          </div>
          <div>
            <h4>Tools</h4>
            <ul>
              {TOOLS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Site</h4>
            <ul>
              {SITE.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Formats</h4>
            <ul>
              {FORMATS.map((link) => (
                <li key={link.label}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="ftr-bottom">
          <span>© {new Date().getFullYear()} MetadataWiper</span>
          <span>
            Removes embedded metadata only. Does not alter image content and is not a tool for evading
            detection systems or disclosure laws.
          </span>
        </div>
      </div>
    </footer>
  );
}
