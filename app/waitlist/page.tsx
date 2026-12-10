import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import WaitlistForm from "@/components/WaitlistForm";

export const metadata: Metadata = {
  title: "API Waitlist — Integrations, Later",
  description:
    "Be notified when the optional hosted API ships: a REST endpoint that runs the same strippers for automated pipelines. The browser tool stays free.",
  alternates: { canonical: "/waitlist/" },
  openGraph: {
    type: "website",
    siteName: "MetadataWiper",
    title: "API Waitlist — Integrations, Later",
    description:
      "A REST endpoint for automated pipelines. Optional, and never required — everything in the browser stays free.",
    url: "/waitlist/",
  },
  twitter: {
    card: "summary_large_image",
    title: "API Waitlist — Integrations, Later",
    description:
      "A REST endpoint for automated pipelines. Optional, and never required — everything in the browser stays free.",
  },
};

const scope = [
  {
    title: "Hosted endpoint",
    body:
      "A REST call that takes a file and returns the cleaned file plus the same field report you see in the browser.",
  },
  {
    title: "Same engine",
    body:
      "The API would wrap the identical strippers — same lossless removal, same format coverage, no second implementation.",
  },
  {
    title: "For pipelines, not people",
    body:
      "Only useful where a browser cannot run: CI jobs, backend uploads, scheduled cleanups. If you can open this page, you do not need it.",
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
              api · not built yet
            </span>
            <h1 className="h1">Join the API waitlist</h1>
            <p className="lede">
              The tool itself is free and always will be, batch included. This list is only for the
              optional hosted API — for pipelines that cannot run a browser.
            </p>
            <WaitlistForm />
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <h2 className="sec-kicker">What the API would cover</h2>
              <h3 className="h3">A server endpoint, nothing taken away</h3>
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
