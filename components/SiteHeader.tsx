import Link from "next/link";

const NAV = [
  { href: "/metadata-remover/", label: "Batch" },
  { href: "/remove-exif-data/", label: "EXIF" },
  { href: "/ai-metadata-remover/", label: "AI & C2PA" },
  { href: "/remove-metadata-from-pdf/", label: "PDF" },
  { href: "/remove-metadata-from-video/", label: "Video" },
  { href: "/pricing/", label: "Pricing" },
];

export default function SiteHeader({ active = "" }: { active?: string }) {
  return (
    <header className="hdr">
      <div className="wrap hdr-inner">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">
            M
          </span>
          MetadataWiper
        </Link>
        <nav className="nav" aria-label="Tools">
          {NAV.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={active === link.href ? "is-active" : undefined}
            >
              {link.label}
            </Link>
          ))}
          <Link href="/#tool" className="nav-cta">
            Scan a file
          </Link>
        </nav>
      </div>
    </header>
  );
}
