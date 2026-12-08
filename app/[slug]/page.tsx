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
      title: page.title,
      description: page.description,
      url: `/${page.slug}/`,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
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
            <p className="sec-kicker">How it works</p>
            <h2 className="h2">{page.h1}, without the guesswork</h2>
            <p>{page.intro[0]}</p>
            <p>{page.intro[1]}</p>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <p className="sec-kicker">Details</p>
              <h2 className="h2">{page.cardsTitle}</h2>
            </div>
            <div className="cards-grid">
              {page.cards.map((card) => (
                <article className="card" key={card.title}>
                  <h3>
                    <span className="tick" aria-hidden="true">
                      ✓
                    </span>
                    {card.title}
                  </h3>
                  <p>{card.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <p className="sec-kicker">Supported formats</p>
              <h2 className="h2">What this tool can clean</h2>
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
              <p className="sec-kicker">FAQ</p>
              <h2 className="h2">Questions about {page.h1.toLowerCase()}</h2>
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
              <p className="sec-kicker">Related</p>
              <h2 className="h2">Other metadata tools</h2>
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
