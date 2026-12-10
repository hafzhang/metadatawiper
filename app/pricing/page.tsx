import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Pricing — Everything Is Free",
  description:
    "Everything is free: single files, whole folders, queue, progress and ZIP export, all in your browser. A hosted API comes later for integrations.",
  alternates: { canonical: "/pricing/" },
  openGraph: {
    type: "website",
    siteName: "MetadataWiper",
    title: "Pricing — Everything Is Free",
    description:
      "Single files or whole folders — queue, progress and ZIP export run in your browser, free. A hosted API comes later for integrations.",
    url: "/pricing/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pricing — Everything Is Free",
    description:
      "Single files or whole folders — queue, progress and ZIP export run in your browser, free. A hosted API comes later.",
  },
};

const tiers = [
  {
    name: "Free",
    price: "$0",
    priceDetail: "forever",
    blurb: "Everything. No account. No upload.",
    features: [
      "Any supported format: JPG, PNG, WebP, MP4, MOV, PDF",
      "Whole folders in one pass — queue, progress, ZIP download",
      "Scan first — see every field before removal",
      "Lossless container-level stripping, never re-encoded",
      "No account, no sign-up, no file limits",
      "All five tool pages (photos, AI/C2PA, PDF, video)",
    ],
    cta: { label: "Use the tool", href: "/" },
    highlight: false,
  },
  {
    name: "API",
    price: "Later",
    priceDetail: "for integrations",
    blurb: "Optional, for pipelines. Never required to use the tool.",
    features: [
      "Hosted REST endpoint for automated pipelines",
      "Same strippers and field report as the free tool",
      "For servers that cannot run a browser",
      "In development — join the waitlist",
    ],
    cta: { label: "Join the API waitlist", href: "/waitlist/" },
    highlight: true,
  },
];

const row = [
  ["Stripping accuracy", "Lossless, all five formats", "Same engine"],
  ["Re-encoding", "Never — pixels untouched", "Never"],
  ["Whole folders + ZIP", "Yes, in your browser", "Not needed"],
  ["Field-level selection", "Coming in v2, free", "Same"],
  ["Price", "$0, forever", "Per call, if it ships"],
  ["Account required", "No", "Yes (billing only)"],
];

export default function PricingPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="hero">
          <div className="wrap">
            <span className="eyebrow">
              <span className="dot" aria-hidden="true" />
              pricing
            </span>
            <h1 className="h1">Everything is free. Forever.</h1>
            <p className="lede">
              No tiers, no per-file limits, no card. Strip one image or a whole folder — the queue,
              the progress bar and the ZIP export all run in your browser.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="wrap prose">
            <h2 className="sec-kicker">Why it is free</h2>
            <h3 className="h3">A privacy tool cannot charge for privacy</h3>
            <p>
              Charging for the stripping itself would mean the only way to use the tool is to hand
              over an email, a payment method and a stable identity — the exact opposite of what
              this site is supposed to stand for.
            </p>
            <p>
              Batch is not an exception. Processing a folder is the same code as processing one file,
              just called in a loop; the ZIP is written in the browser too. There is no server cost to
              recover, so there is no reason to meter it.
            </p>
            <p>
              The moment a feature needs a server, it stops being private. If a hosted API ever ships,
              it will sit beside the free tool as an optional convenience — never as a gate in front
              of it.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="pricing-grid">
              {tiers.map((tier) => (
                <div
                  key={tier.name}
                  className={`pricing-card${tier.highlight ? " is-highlight" : ""}`}
                >
                  <div className="pricing-top">
                    <div>
                      <div className="pricing-name">{tier.name}</div>
                      <div className="pricing-price">
                        {tier.price}
                        <span className="pricing-detail"> / {tier.priceDetail}</span>
                      </div>
                    </div>
                    <div className="pricing-blurb">{tier.blurb}</div>
                  </div>
                  <ul className="pricing-list">
                    {tier.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                  <a className={`btn ${tier.highlight ? "btn-accent" : ""}`} href={tier.cta.href}>
                    {tier.cta.label}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <h2 className="sec-kicker">Side by side</h2>
              <h3 className="h3">What you get today, and what may come later</h3>
            </div>
            <div className="table-wrap">
              <table className="formats pricing-table">
                <thead>
                  <tr>
                    <th>Feature</th>
                    <th>Free</th>
                    <th>API (later)</th>
                  </tr>
                </thead>
                <tbody>
                  {row.map(([feature, free, api]) => (
                    <tr key={feature}>
                      <td>{feature}</td>
                      <td>{free}</td>
                      <td>{api}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap prose">
            <h2 className="sec-kicker">If the API ships</h2>
            <h3 className="h3">What would actually cost money</h3>
            <p>
              A hosted REST endpoint has to run somewhere, and someone has to pay for that machine.
              That is the only thing that could ever carry a price — and only for people who need it.
            </p>
            <p>
              Nothing that runs in your browser is on that list: single files, whole folders, the
              queue, the progress bar, the ZIP, the field report. Those stay free, without an account.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
