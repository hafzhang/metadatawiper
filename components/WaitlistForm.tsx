"use client";

import { useState } from "react";

export default function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [opened, setOpened] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Assembled at runtime so the address never appears as a static
    // mailto: in the HTML (which proxy layers rewrite into obfuscated links).
    const inbox = ["hello", "metadatawiper.com"].join("@");
    const subject = encodeURIComponent("MetadataWiper API waitlist");
    const body = encodeURIComponent(
      `Please add me to the API waitlist.\n\nEmail: ${email || "(not provided)"}\n` +
        "Use case: automated pipeline / backend integration"
    );
    window.location.href = `mailto:${inbox}?subject=${subject}&body=${body}`;
    setOpened(true);
  }

  return (
    <form className="waitlist-form" onSubmit={handleSubmit}>
      <label className="visually-hidden" htmlFor="waitlist-email">
        Email address
      </label>
      <input
        id="waitlist-email"
        type="email"
        name="email"
        placeholder="you@company.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />
      <button className="btn btn-accent" type="submit">
        Join the API waitlist
      </button>
      <p className="waitlist-note">
        {opened
          ? "Your mail app should have opened with the request ready to send. Nothing is stored on this site."
          : "This opens a pre-filled email in your mail app. Nothing is submitted to a server, and nothing is stored on this site."}
      </p>
    </form>
  );
}
