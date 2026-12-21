/**
 * Structured data for search engines, as a JSON-LD <script> (not run by the
 * browser, so the CSP doesn't apply). "<" is escaped so content can never
 * close the tag early (the Next.js JSON-LD guide's advice).
 */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
