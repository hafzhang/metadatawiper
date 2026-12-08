import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="hero">
          <div className="wrap">
            <span className="eyebrow">
              <span className="dot" aria-hidden="true" />
              404
            </span>
            <h1 className="h1">This page is already clean</h1>
            <p className="lede">
              The URL you followed does not exist. The tool is on the home page — same engine, every
              format.
            </p>
            <p style={{ marginTop: 24 }}>
              <Link className="btn btn-accent" href="/">
                Go to the metadata remover
              </Link>
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
