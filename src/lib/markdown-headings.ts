export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
/** Just what the plugin below touches of a Markdown syntax tree (mdast) */
export type MdNode = { type: string; depth?: number; children?: MdNode[] };

/**
 * A remark plugin: shifts all headings so the shallowest one becomes `top`,
 * keeping their relative levels. The page already has its own <h1> (and
 * sometimes a section <h2>), and content may start at "#", "##" or "###",
 * so without this the outline could skip a level (axe's heading-order).
 */
export function shiftHeadings(top: HeadingLevel) {
  return () => (tree: MdNode) => {
    const headings: MdNode[] = [];
    const collect = (node: MdNode) => {
      if (node.type === "heading") headings.push(node);
      node.children?.forEach(collect);
    };
    collect(tree);
    if (headings.length === 0) return;
    const shift = top - Math.min(...headings.map((h) => h.depth ?? 1));
    for (const heading of headings) {
      heading.depth = Math.min(Math.max((heading.depth ?? 1) + shift, 1), 6);
    }
  };
}
