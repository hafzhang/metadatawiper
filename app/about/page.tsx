import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "About — Why MetadataWiper never uploads",
  description:
    "Why we built MetadataWiper, how it stays honest about privacy, and how to verify yourself that nothing is uploaded.",
  alternates: { canonical: "/about/" },
  openGraph: {
    type: "website",
    siteName: "MetadataWiper",
    title: "About — Why MetadataWiper never uploads",
    description:
      "Why we built MetadataWiper, how it stays honest about privacy, and how to verify yourself that nothing is uploaded.",
    url: "/about/",
  },
  twitter: {
    card: "summary_large_image",
    title: "About — Why MetadataWiper never uploads",
    description:
      "Why we built MetadataWiper, how it stays honest about privacy, and how to verify yourself that nothing is uploaded.",
  },
};

const body = [
  "MetadataWiper started with a single fact: the average camera writes GPS coordinates accurate to a few metres into every photo, and most of us have never seen them. A friend posted a holiday photo and I opened it in a hex viewer for fun — that was the day I realised how completely invisible this stuff is, and how casually we ship it to the cloud.",
  "There are plenty of metadata removers already. Most of them upload your file to a server, re-encode it, and hand it back with a tagline about 'privacy'. Some of them are honest about what they do, and some of them are not. Either way, the file was out of your device, and you will never know whether a copy stayed behind.",
  "So this tool is built the other way around. Every stripper — JPEG, PNG, WebP, MP4, PDF — runs as pure TypeScript in the browser, against the bytes of your file, through the File API. There is no upload endpoint. There is no queue. There is no storage bucket. If you want to prove this to yourself, open DevTools, switch to the Network tab, drop a file into the tool, and watch. Nothing leaves the page.",
  "We also scan before we clean. That is a deliberate choice, not a feature creep. Removing metadata blindly is easy — showing someone exactly what they were about to send is the work. The whole UX is built around that moment: GPS coordinates in plain English, the body serial number next to the camera model, a C2PA manifest that names the model and sometimes the prompt.",
  "The scope is narrow on purpose. HEIC and AVIF are on the list but still too much work for segment-level stripping. MKV and WebM are EBML containers, not ISO-BMFF boxes. Those will come when the strippers are written, not before. Shipping an MVP that covers JPG, PNG, WebP, MP4, MOV and PDF correctly was more important than pretending to cover everything and doing it badly.",
  "If you want to audit the code, the strippers are small and readable — each format is a single file in lib/strip/. Pull requests that add a format or fix a field tag are welcome. The scan contract is that every field label is human-readable before it gets listed, and the strip contract is that nothing is re-encoded.",
];

const howToVerify = [
  "Open DevTools (F12 on Chrome, Cmd+Option+I on Safari). Switch to the Network tab. Make sure 'Preserve log' is on.",
  "Drop any supported file into the tool.",
  "Look at the Network tab. There will be zero requests made to any server. The tool reads your file through the browser File API and writes the cleaned version in memory.",
  "If you want to be absolutely sure, you can disconnect your network adapter and use the tool. It will still work.",
];

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="hero">
          <div className="wrap">
            <span className="eyebrow">
              <span className="dot" aria-hidden="true" />
              why this exists
            </span>
            <h1 className="h1">About MetadataWiper</h1>
            <p className="lede">
              A narrow, honest tool for a specific kind of invisible data.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="wrap prose">
            <h2 className="sec-kicker">How it works — for real</h2>
            <h3 className="h3">No upload. No server. No dark magic.</h3>
            {body.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <h2 className="sec-kicker">Verify it yourself</h2>
              <h3 className="h3">Four steps to prove nothing leaves the page</h3>
              <p className="sec-sub">
                Privacy claims you cannot verify are just marketing. Here is the click-by-click proof.
              </p>
            </div>
            <div className="cards-grid">
              {howToVerify.map((step, index) => (
                <article className="card" key={index}>
                  <h4>
                    <span className="tick" aria-hidden="true">
                      {index + 1}
                    </span>
                    Step {index + 1}
                  </h4>
                  <p>{step}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
