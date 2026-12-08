import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import SiteHeader from "@/components/SiteHeader";
import Tool from "@/components/Tool";
import { FORMAT_ROWS, SITE_URL, TOOL_PAGES, getToolPage } from "@/lib/pages";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOOL_PAGES.map((page) => ({ slug: page.slug }));
}

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getToolPage(slug);
  if (!page) return {};
  return {
    title: { absolute: page.title },
    description: page.description,
    alternates: { canonical: `/${page.slug}/` },
    openGraph: {
      type: "website",
      siteName: "MetadataWiper",
      title: page.title,
      description: page.description,
      url: `/${page.slug}/`,
      images: [
        {
          url: "/og.png",
          width: 1200,
          height: 630,
          alt: "MetadataWiper scan result: six metadata fields found and erased locally, no upload",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
      images: ["/og.png"],
    },
  };
}

export default async function ToolPageView({ params }: PageProps) {
  const { slug } = await params;
  const page = getToolPage(slug);
  if (!page) notFound();

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: page.faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `${page.h1} — MetadataWiper`,
    url: `${SITE_URL}/${page.slug}/`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any modern browser",
    description: page.description,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "MetadataWiper", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: page.h1,
        item: `${SITE_URL}/${page.slug}/`,
      },
    ],
  };

  return (
    <>
      <JsonLd data={appJsonLd} />
      <JsonLd data={faqJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <SiteHeader active={`/${page.slug}/`} />

      <main id="main">
        <section className="hero">
          <div className="wrap">
            <span className="eyebrow">
              <span className="dot" aria-hidden="true" />
              runs locally · no upload · lossless
            </span>
            <h1 className="h1">{page.h1}</h1>
            <p className="lede">{page.lede}</p>
            <div className="trust">
              <span>Files never leave your device</span>
              <span>No re-encoding</span>
              <span>Batch and ZIP download</span>
            </div>
          </div>
        </section>

        <section className="tool-block">
          <div className="wrap">
            <Tool />
          </div>
        </section>

        <section className="section">
          <div className="wrap prose">
            <h2 className="sec-kicker">How it works</h2>
            <h3 className="h3">{page.h1}, without the guesswork</h3>
            <p>{page.intro[0]}</p>
            <p>{page.intro[1]}</p>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <h2 className="sec-kicker">Details</h2>
              <h3 className="h3">{page.cardsTitle}</h3>
            </div>
            <div className="cards-grid">
              {page.cards.map((card) => (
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

        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <h2 className="sec-kicker">Supported formats</h2>
              <h3 className="h3">What this tool can clean</h3>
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

        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <h2 className="sec-kicker">FAQ</h2>
              <h3 className="h3">Questions about {page.h1.toLowerCase()}</h3>
            </div>
            <div className="faq">
              {page.faq.map((item) => (
                <details key={item.q}>
                  <summary>{item.q}</summary>
                  <p className="a">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <h2 className="sec-kicker">Related</h2>
              <h3 className="h3">Other metadata tools</h3>
            </div>
            <div className="related">
              {page.related.map((link) => (
                <Link href={link.href} key={link.href}>
                  <span className="r-title">
                    {link.label}
                    <span className="arrow" aria-hidden="true">
                      →
                    </span>
                  </span>
                  <span className="r-blurb">{link.blurb}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
