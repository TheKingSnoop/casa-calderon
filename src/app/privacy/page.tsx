import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Privacy",
  description:
    "How Casa Calderon handles your privacy: no cookies, no tracking, and what we do with emails you send us.",
  path: "/privacy/",
});

/** Change this date whenever the wording below changes */
const LAST_UPDATED = "2026-12-18";

const linkClass = "text-accent underline underline-offset-2";

/**
 * Privacy (M5, agreed 2026-12-09). A site policy, so it lives here rather
 * than in content/. Every statement must stay true of the code and the
 * infrastructure:
 * - no cookies or tracking, nothing loaded from other servers: the CSP in
 *   infra/lib/security-headers.ts only allows the site's own files
 * - the theme choice: localStorage, in components/theme-toggle.tsx
 * - hosting: S3 in eu-west-2 (London) behind CloudFront, with logging off
 *   (enableLogging: false in infra/lib/site-stack.ts)
 * Update this page (and LAST_UPDATED) if any of that changes, for example
 * a contact form or analytics (both make a privacy notice required).
 */
export default function PrivacyPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-6 py-12">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Privacy
        </h1>
        <p className="text-lg text-muted">
          The short version: no cookies, no tracking, and we don&apos;t collect
          anything about you.
        </p>
        <p className="text-sm text-muted">
          Last updated{" "}
          <time dateTime={LAST_UPDATED}>{formatDate(LAST_UPDATED)}</time>
        </p>
      </header>

      <Section id="who" title="Who we are">
        <p>
          Casa Calderon is the portfolio of the Calderon Patiño family. We run
          this site ourselves, and you can reach us through the{" "}
          <Link href="/contact/" className={linkClass}>
            Contact page
          </Link>
          .
        </p>
      </Section>

      <Section id="cookies" title="Cookies and tracking">
        <p>
          We don&apos;t set any cookies, and there&apos;s no analytics,
          advertising or tracking of any kind. The site doesn&apos;t load
          anything from other companies&apos; servers either: the fonts and
          images all come from this site.
        </p>
      </Section>

      <Section id="theme" title="Your light or dark mode choice">
        <p>
          If you use the light/dark switch in the header, your choice is saved
          in your own browser (its local storage) so the site remembers it next
          time. It never leaves your device, and clearing this site&apos;s data
          in your browser removes it.
        </p>
      </Section>

      <Section id="hosting" title="Hosting">
        <p>
          The site is hosted on Amazon Web Services (AWS): it&apos;s stored in
          London and delivered through AWS&apos;s content delivery network,
          CloudFront. Like any web host, AWS has to handle technical details
          such as your IP address to send you each page. We have visitor logs
          switched off, so we don&apos;t keep a record of your visits.
        </p>
      </Section>

      <Section id="email" title="If you email us">
        <p>
          If you write to our shared inbox, or to one of us, we only use your
          email address and message to reply to you. We don&apos;t share them
          with anyone or add you to a mailing list. Our shared inbox is a Gmail
          account, so Google stores those emails for us. If you&apos;d like us
          to delete your messages, just ask.
        </p>
      </Section>

      <Section id="links" title="Links to other sites">
        <p>
          We link to other sites, such as GitHub, LinkedIn, Credly and the
          projects we&apos;ve built. They have their own privacy policies, and
          this page doesn&apos;t cover what happens there.
        </p>
      </Section>

      <Section id="rights" title="Your rights">
        <p>
          Under UK data protection law you can ask us what personal data we hold
          about you, and ask us to correct or delete it. Get in touch and
          we&apos;ll reply within a month. You can also complain to the{" "}
          <a href="https://ico.org.uk/make-a-complaint/" className={linkClass}>
            Information Commissioner&apos;s Office
          </a>
          .
        </p>
      </Section>

      <Section id="changes" title="Changes to this page">
        <p>
          If any of this changes, for example if we add a contact form,
          we&apos;ll update this page and the date at the top.
        </p>
      </Section>
    </div>
  );
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className="flex max-w-2xl flex-col gap-3"
    >
      <h2 id={`${id}-title`} className="text-xl font-semibold tracking-tight">
        {title}
      </h2>
      {children}
    </section>
  );
}
