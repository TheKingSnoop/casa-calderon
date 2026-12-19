import { describe, expect, it } from "vitest";
import { type MdNode, shiftHeadings } from "./markdown-headings";

const heading = (depth: number): MdNode => ({ type: "heading", depth });
const depths = (tree: MdNode) =>
  tree.children!.map((node) => node.depth ?? node.children?.[0]?.depth);

function run(top: 2 | 3, ...children: MdNode[]) {
  const tree: MdNode = { type: "root", children };
  shiftHeadings(top)()(tree);
  return depths(tree);
}

describe("shiftHeadings", () => {
  it("moves content that starts at ### up to the page's level", () => {
    expect(run(2, heading(3), heading(4), heading(3))).toEqual([2, 3, 2]);
  });

  it("moves # down, below the page's own <h1>", () => {
    expect(run(2, heading(1), heading(2))).toEqual([2, 3]);
  });

  it("starts at h3 inside a section with its own <h2>", () => {
    expect(run(3, heading(2), heading(3))).toEqual([3, 4]);
  });

  it("finds headings nested in other blocks, like a blockquote", () => {
    const quote: MdNode = { type: "blockquote", children: [heading(4)] };
    expect(run(2, heading(3), quote)).toEqual([2, 3]);
  });

  it("leaves content without headings alone, and never goes past h6", () => {
    expect(run(2, { type: "paragraph" })).toEqual([undefined]);
    expect(run(3, heading(1), heading(6))).toEqual([3, 6]);
  });
});
