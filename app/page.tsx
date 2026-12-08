import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import SiteHeader from "@/components/SiteHeader";
import Tool from "@/components/Tool";
import { FORMAT_ROWS, HOME, SITE_URL, TOOL_PAGES } from "@/lib/pages";

export const metadata: Metadata = {
  title: { absolute: HOME.title },
  description: HOME.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "MetadataWiper",
    title: HOME.title,
    description: HOME.description,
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
    title: HOME.title,
    description: HOME.description,
    images: ["/og.png"],
  },
};

const SAMPLE_ROWS = [
  { label: "GPS", value: "31.2304° N, 121.4737° E" },
  { label: "Camera", value: "iPhone 15 Pro" },
  { label: "Serial", value: "35F8C2A1D9" },
  { label: "Taken", value: "2026-11-02 18:42:11" },
  { label: "Software", value: "Adobe Lightroom 14.0" },
  { label: "C2PA", value: "Signed · DALL·E 3" },
];

export default function HomePage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME.faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "MetadataWiper",
    url: SITE_URL,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any modern browser",
    browserRequirements: "Requires JavaScript",
    description: HOME.description,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    featureList: [
      "Remove EXIF, GPS and camera metadata from images",
      "Remove C2PA content credentials and AI provenance tags",
      "Remove PDF Info dictionary and XMP metadata",
      "Remove MP4/MOV udta metadata without re-encoding",
      "No upload: processing happens in the browser",
    ],
  };

  return (
    <>
      <JsonLd data={appJsonLd} />
      <JsonLd data={faqJsonLd} />
      <SiteHeader active="/" />

      <main id="main">
        <section className="hero">
          <div className="wrap hero-grid">
            <div>
              <span className="eyebrow">
                <span className="dot" aria-hidden="true" />
                100% in-browser · no upload
              </span>
              <h1 className="h1">{HOME.h1}</h1>
              <p className="lede">{HOME.lede}</p>
              <div className="trust">
                <span>Files never leave your device</span>
                <span>Lossless — no re-encoding</span>
                <span>No account, no limits</span>
              </div>
            </div>

            <aside className="sample" aria-hidden="true">
              <div className="sample-head">
                <span>metadata found · IMG_4821.jpg</span>
                <span className="mono">6</span>
              </div>
              <dl>
                {SAMPLE_ROWS.map((row) => (
                  <div className="sample-row is-struck" key={row.label}>
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="sample-foot">
                <span>→ erased in 12 ms</span>
              </div>
            </aside>
          </div>
        </section>

        <section className="tool-block">
          <div className="wrap">
            <Tool />
          </div>
        </section>

        <section className="section" id="how-to">
          <div className="wrap">
            <div className="section-head">
              <h2 className="sec-kicker">How to remove metadata from an image in 3 steps</h2>
              <h3 className="h3">Three steps. Nothing is uploaded. Nothing is re-encoded.</h3>
              <p className="sec-sub">
                Scan first, clean second. The order is the point — you decide what disappears from
                the file, not a black box server.
              </p>
            </div>
            <div className="cards-grid">
              {HOME.steps.map((step, index) => (
                <article className="card" key={step.title}>
                  <h4>
                    <span className="tick" aria-hidden="true">
                      {index + 1}
                    </span>
                    {step.title}
                  </h4>
                  <p>{step.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="what-we-remove">
          <div className="wrap">
            <div className="section-head">
              <h2 className="sec-kicker">What removing metadata from an image deletes</h2>
              <h3 className="h3">Six groups of hidden data, one pass</h3>
              <p className="sec-sub">
                Every field is listed with its readable value before anything is deleted, so you know
                exactly what leaves the file.
              </p>
            </div>
            <div className="cards-grid">
              {HOME.cards.map((card) => (
                <article className="card" key={card.title}>
                  <h4>
                    <span className="tick" aria-hidden="true">
                      ✓
                    </span>
                    {card.title}
                  </h4>
                  <p>{card.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="formats">
          <div className="wrap">
            <div className="section-head">
              <h2 className="sec-kicker">Supported formats</h2>
              <h3 className="h3">Remove metadata from image without re-encoding</h3>
              <p className="sec-sub">
                Each format has its own stripper. None of them decode and re-encode your content.
              </p>
            </div>
            <div className="table-wrap">
              <table className="formats">
                <thead>
                  <tr>
                    <th>Format</th>
                    <th>What is removed</th>
                    <th>Quality</th>
                  </tr>
                </thead>
                <tbody>
                  {FORMAT_ROWS.map((row) => (
                    <tr key={row.format}>
                      <td>{row.format}</td>
                      <td>{row.strips}</td>
                      <td>
                        <span className="tag-loss">{row.quality}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="section" id="why-local">
          <div className="wrap prose">
            <h2 className="sec-kicker">Why local</h2>
            <h3 className="h3">A privacy tool you can verify</h3>
            <p>{HOME.intro[0]}</p>
            <p>{HOME.intro[1]}</p>
            <p>{HOME.intro[2]}</p>
          </div>
        </section>

        <section className="section" id="platforms">
          <div className="wrap">
            <div className="section-head">
              <h2 className="sec-kicker">Which platforms strip metadata automatically</h2>
              <h3 className="h3">Most do — the ones that matter do not</h3>
              <p className="sec-sub">{HOME.platformsIntro}</p>
            </div>
            <div className="cards-grid">
              {HOME.platforms.map((platform) => (
                <article className="card" key={platform.title}>
                  <h4>{platform.title}</h4>
                  <p>{platform.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="faq">
          <div className="wrap">
            <div className="section-head">
              <h2 className="sec-kicker">FAQ</h2>
              <h3 className="h3">Questions people actually ask</h3>
            </div>
            <div className="faq">
              {HOME.faq.map((item) => (
                <details key={item.q}>
                  <summary>{item.q}</summary>
                  <p className="a">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="tools">
          <div className="wrap">
            <div className="section-head">
              <h2 className="sec-kicker">More tools</h2>
              <h3 className="h3">Pick the page for your file type</h3>
            </div>
            <div className="related">
              {TOOL_PAGES.map((page) => (
                <Link href={`/${page.slug}/`} key={page.slug}>
                  <span className="r-title">
                    {page.h1}
                    <span className="arrow" aria-hidden="true">
                      →
                    </span>
                  </span>
                  <span className="r-blurb">{page.lede}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
