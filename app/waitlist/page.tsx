import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import WaitlistForm from "@/components/WaitlistForm";

export const metadata: Metadata = {
  title: "Pro Waitlist — Batch & API Access",
  description:
    "Join the MetadataWiper Pro waitlist for folder batching, ZIP export and a hosted API endpoint. The free single-file tool stays free.",
  alternates: { canonical: "/waitlist/" },
  openGraph: {
    type: "website",
    siteName: "MetadataWiper",
    title: "Pro Waitlist — Batch & API Access",
    description:
      "Folder batching, ZIP export and a hosted API endpoint. The free single-file tool stays free.",
    url: "/waitlist/",
  },
};

const scope = [
  {
    title: "Folder batching",
    body:
      "Queue a whole shoot instead of dropping files one at a time. Progress per file, then a single ZIP with cleaned names.",
  },
  {
    title: "Hosted API",
    body:
      "A REST endpoint for pipelines that need to strip metadata server-side — same strippers, same field report, billed per call.",
  },
  {
    title: "Audit reports",
    body:
      "A CSV of every field removed, per file, so you can prove a batch was cleaned before it shipped.",
  },
];

export default function WaitlistPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="hero">
          <div className="wrap">
            <span className="eyebrow">
              <span className="dot" aria-hidden="true" />
              pro · in development
            </span>
            <h1 className="h1">Join the Pro waitlist</h1>
            <p className="lede">
              The free tool is not going anywhere. Pro is for the two things that need a server:
              processing whole folders at once, and being called from a pipeline.
            </p>
            <WaitlistForm />
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <h2 className="sec-kicker">What Pro covers</h2>
              <h3 className="h3">Batch and API only — never the core tool</h3>
            </div>
            <div className="cards-grid">
              {scope.map((item) => (
                <article className="card" key={item.title}>
                  <h4>{item.title}</h4>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
