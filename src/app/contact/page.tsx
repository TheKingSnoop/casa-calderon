import type { Metadata } from "next";
import Link from "next/link";
import { EmailLink } from "@/components/email-link";
import { getCollective, getMembers } from "@/lib/content";
import { encodeEmail } from "@/lib/format";
import { pageTitle } from "@/lib/site";

export const metadata: Metadata = {
  title: pageTitle("Contact"),
  description:
    "Get in touch with the Calderon Patiño family: our shared inbox, or any one of us.",
};

const linkClass = "text-accent underline underline-offset-2";

/**
 * Contact (FR-6), step 1: the shared inbox and each of us. A form that
 * sends email comes later, with the custom domain (M5). The details come
 * from content/collective.md, so nothing shows on the live site until the
 * family publishes that file.
 */
export default function ContactPage() {
  const collective = getCollective();
  const team = getMembers().filter((m) => m.kind === "core");

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-6 py-12">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Get in contact
        </h1>
        {collective?.contact && (
          <p className="text-lg text-muted">{collective.contact}</p>
        )}
      </header>

      {!collective ? (
        <p className="text-muted">Contact details are coming soon.</p>
      ) : (
        <>
          {collective.email && (
            <section
              aria-labelledby="email-title"
              className="flex flex-col gap-3"
            >
              <h2
                id="email-title"
                className="text-xl font-semibold tracking-tight"
              >
                Email us
              </h2>
              <p className="text-muted">
                Our shared inbox. All of us read it, so it&apos;s the best way
                to reach the family.
              </p>
              <p className="text-lg">
                <EmailLink
                  encoded={encodeEmail(collective.email)}
                  className={linkClass}
                  copyable
                />
              </p>
            </section>
          )}

          {team.length > 0 && (
            <section
              aria-labelledby="team-title"
              className="flex flex-col gap-3"
            >
              <h2
                id="team-title"
                className="text-xl font-semibold tracking-tight"
              >
                Or one of us
              </h2>
              <ul className="flex flex-col divide-y divide-border">
                {team.map((member) => (
                  <li
                    key={member.slug}
                    className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3"
                  >
                    <div>
                      <Link
                        href={`/members/${member.slug}/`}
                        className="font-medium hover:underline"
                      >
                        {member.name}
                      </Link>
                      <p className="text-sm text-muted">{member.role}</p>
                    </div>
                    {member.links.linkedin && (
                      <a
                        href={member.links.linkedin}
                        className={`text-sm ${linkClass}`}
                        aria-label={`${member.name} on LinkedIn`}
                      >
                        LinkedIn
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
