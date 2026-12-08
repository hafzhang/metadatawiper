import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Privacy — MetadataWiper collects nothing",
  description:
    "MetadataWiper does not upload your files, does not read their contents, and does not set cross-site tracking cookies. Here is exactly what runs in your browser.",
  alternates: { canonical: "/privacy/" },
  openGraph: {
    type: "website",
    siteName: "MetadataWiper",
    title: "Privacy — MetadataWiper collects nothing",
    description:
      "MetadataWiper does not upload your files, does not read their contents, and does not set cross-site tracking cookies.",
    url: "/privacy/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy — MetadataWiper collects nothing",
    description:
      "MetadataWiper does not upload your files, does not read their contents, and does not set cross-site tracking cookies.",
  },
};

const principles = [
  {
    title: "Files never leave your device",
    body:
      "The tool uses the browser File API to read and write files in memory. There is no upload endpoint, no server processing, and no storage bucket. Open DevTools → Network to verify for yourself.",
  },
  {
    title: "We do not read file contents",
    body:
      "The application code lives entirely in your browser. We do not run a backend service that receives your files. No copy of your file exists outside of your device.",
  },
  {
    title: "No cross-site tracking cookies",
    body:
      "This site does not use Google Analytics or any third-party analytics. We may add a privacy-friendly analytics provider in the future if we need basic page-view counts, but we will never use a provider that sets cross-site cookies.",
  },
  {
    title: "No data collection on the free tier",
    body:
      "Metadata stripping is free and anonymous. No account is required, no email is asked for, and no usage log is kept that ties a session to a person.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="hero">
          <div className="wrap">
            <span className="eyebrow">
              <span className="dot" aria-hidden="true" />
              privacy is the product
            </span>
            <h1 className="h1">Privacy at MetadataWiper</h1>
            <p className="lede">
              This tool cannot be honest about privacy if it contradicts itself. So the rules are
              narrow, explicit, and easy to verify.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <h2 className="sec-kicker">Four ground rules</h2>
              <h3 className="h3">What we do, and what we do not do</h3>
            </div>
            <div className="cards-grid">
              {principles.map((principle) => (
                <article className="card" key={principle.title}>
                  <h4>{principle.title}</h4>
                  <p>{principle.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap prose">
            <h2 className="sec-kicker">Caveats</h2>
            <h3 className="h3">The honest fine print</h3>
            <p>
              MetadataWiper is an application that runs in your browser. The files you upload to it
              never leave your device. That statement does not extend to your browser vendor, your
              operating system, or any network proxy that sits between you and the internet.
            </p>
            <p>
              MetadataWiper does not remove watermarks or alter image content. It only removes
              metadata from the container. If a tool or platform offers a service that claims to do
              more than this, we cannot speak to what it does.
            </p>
            <p>
              If you believe you have been harmed by the metadata in a file, or by someone's use of
              metadata against you, contact a local lawyer or advocacy organisation. This tool is a
              technical convenience, not a legal advice service.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
