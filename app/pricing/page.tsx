import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Pricing — Free Files, Pro Batch & API",
  description:
    "Free tier for single files with no limits. Pro tier: batch processing for whole folders and a hosted API for integrations. Prices and scope.",
  alternates: { canonical: "/pricing/" },
  openGraph: {
    type: "website",
    siteName: "MetadataWiper",
    title: "Pricing — Free Files, Pro Batch & API",
    description:
      "Free tier for single files with no limits. Pro tier: batch processing for whole folders and a hosted API for integrations.",
    url: "/pricing/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pricing — Free Files, Pro Batch & API",
    description:
      "Free tier for single files with no limits. Pro tier: batch processing for whole folders and a hosted API for integrations.",
  },
};

const tiers = [
  {
    name: "Free",
    price: "$0",
    priceDetail: "forever",
    blurb: "One file at a time. No account. No upload.",
    features: [
      "Any supported format: JPG, PNG, WebP, MP4, MOV, PDF",
      "Scan first — see every field before removal",
      "Lossless container-level stripping",
      "No account, no sign-up, no limits on the number of files",
      "All five tool pages (photos, AI/C2PA, PDF, video)",
    ],
    cta: { label: "Use the tool", href: "/" },
    highlight: false,
  },
  {
    name: "Pro",
    price: "$9",
    priceDetail: "per month",
    blurb: "Batch and API — for teams, freelancers and automations.",
    features: [
      "Whole folders in one pass — queue, progress, ZIP download",
      "Hosted API endpoint for integrations",
      "Field-level selection coming soon (strip GPS, keep EXIF)",
      "Audit report CSV with before/after field counts",
      "Priority on new format support",
    ],
    cta: { label: "Join the waitlist", href: "/waitlist/" },
    highlight: true,
  },
];

const row = [
  ["Stripping accuracy", "Lossless container-level for all five formats", "Same engine"],
  ["Re-encoding", "Never — pixels are untouched", "Never"],
  ["Field-level control", "All fields removed together", "Coming in v2"],
  ["Batch processing", "One file at a time, unlimited", "Yes, queue + ZIP"],
  ["API", "None", "Hosted REST endpoint"],
  ["Account required", "No", "Yes (for billing)"],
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
            <h1 className="h1">Free for the tool. Pro for batch and API.</h1>
            <p className="lede">
              Stripping metadata is free, private, and always will be. Pro is for the two things that
              need infrastructure: processing whole folders at once and being called programmatically.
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
                  <a
                    className={`btn ${tier.highlight ? "btn-accent" : ""}`}
                    href={tier.cta.href}
                  >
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
              <h3 className="h3">What you get in each tier</h3>
            </div>
            <div className="table-wrap">
              <table className="formats pricing-table">
                <thead>
                  <tr>
                    <th>Feature</th>
                    <th>Free</th>
                    <th>Pro</th>
                  </tr>
                </thead>
                <tbody>
                  {row.map(([feature, free, pro]) => (
                    <tr key={feature}>
                      <td>{feature}</td>
                      <td>{free}</td>
                      <td>{pro}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap prose">
            <h2 className="sec-kicker">Why the split</h2>
            <h3 className="h3">A privacy tool cannot charge for privacy</h3>
            <p>
              We will never charge for the core stripping feature. Doing so would mean the only way
              to use the tool is to give us an email, a payment method and a stable identity — the
              exact opposite of what this site is supposed to stand for.
            </p>
            <p>
              What <em>does</em> need infrastructure is a hosted API endpoint and queueing a folder
              of 500 files into a single archive. Both of those require a server, both of those cost
              money, and neither of them touches the privacy of the core tool.
            </p>
            <p>
              If the split ever blurs — if we start needing a backend to do something that should
              stay client-side — that is the moment to stop, not to add the feature and call it
              Pro.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
