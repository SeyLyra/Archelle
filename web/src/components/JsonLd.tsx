/** Structured data for search engines (schema.org), as a JSON-LD script tag. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // "<" is escaped so text inside can never close the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
