"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main-content" className="container not-found" tabIndex={-1}>
      <h1>We couldn’t load this page</h1>
      <p>Please try again. If the problem continues, contact the school office.</p>
      <button type="button" className="button button--primary" onClick={reset}>Try again</button>
      <Link href="/">Back to the website</Link>
    </main>
  );
}
