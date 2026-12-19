import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { shiftHeadings } from "@/lib/markdown-headings";

/**
 * Renders a Markdown body from content/ (bios, project write-ups).
 * Safe by default: react-markdown does not render raw HTML, so a stray
 * <script> or <iframe> in a content file is shown as text, never executed.
 */

export function Markdown({
  children,
  headingLevel = 2,
}: {
  children: string;
  /** The level the content's top headings become: 2 under the page's <h1>,
   * 3 inside a section that has its own <h2> */
  headingLevel?: 2 | 3;
}) {
  return (
    <div className="markdown leading-relaxed">
      <ReactMarkdown remarkPlugins={[remarkGfm, shiftHeadings(headingLevel)]}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
