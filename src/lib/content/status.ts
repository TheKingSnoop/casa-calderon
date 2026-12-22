/**
 * What's still left to do before each member can publish (M4): drafts,
 * leftover placeholder text, and optional fields nobody has filled in yet.
 * Powers `npm run content:status` (a read-only report) and the publish
 * guard in `npm run content:check` (nothing published may still contain
 * placeholder text). Build-time only: reads files with Node.
 */
import { existsSync, readFileSync } from "node:fs";
import * as path from "node:path";
import { CELLAR_FILE, type Content } from "./loader";
import type { Member } from "./schema";

/**
 * The words the templates use to mark text that still needs writing. Case
 * matters, so a real sentence like "I drafted the plan" doesn't count.
 * Comments in the YAML count too (e.g. "# PLACEHOLDER: replace the CV").
 */
export const PLACEHOLDER_PATTERN =
  /(?<![A-Za-z])(Placeholder|PLACEHOLDER|DRAFT)(?![A-Za-z])/;

/** The text inside the placeholder CV PDF (public/files/<slug>/cv.pdf) */
const PLACEHOLDER_CV = "Placeholder CV";

export type ItemStatus = {
  /** e.g. 'Project "Casa Calderon website"' */
  label: string;
  /** Relative to the repo root, e.g. content/projects/x.md */
  file: string;
  published: boolean;
  /** What still needs doing in this file, e.g. "placeholder text on lines 3, 8" */
  todo: string[];
  /** Other members credited on a joint item */
  with: string[];
};

export type MemberStatus = {
  slug: string;
  name: string;
  profile: ItemStatus;
  /** Optional profile fields that aren't filled in yet */
  notFilledIn: string[];
  projects: ItemStatus[];
  achievements: ItemStatus[];
  recipes: ItemStatus[];
  /** The Cellar space's wines.json (ADR-0009), if the member has one */
  cellar: ItemStatus | null;
};

export type ContentStatus = {
  home: ItemStatus | null;
  members: MemberStatus[];
};

/** Line numbers (1-based) that contain placeholder text */
export function placeholderLines(text: string): number[] {
  return text
    .split(/\r?\n/)
    .flatMap((line, i) => (PLACEHOLDER_PATTERN.test(line) ? [i + 1] : []));
}

const plural = (n: number, one: string, many = `${one}s`) =>
  n === 1 ? one : many;

/** Optional fields a developer member's page looks bare without */
function notFilledIn(member: Member): string[] {
  const missing: string[] = [];
  if (!member.tagline) missing.push("tagline");
  if (!member.avatar) missing.push("avatar");
  if (!Object.values(member.links).some(Boolean)) missing.push("links");
  if (member.kind === "core") {
    if (!member.skills?.length) missing.push("skills");
    if (!member.experience?.length) missing.push("experience");
  }
  return missing;
}

/**
 * @param rootDir the content/ folder
 * @param content what `loadContent(rootDir)` returned
 */
export function contentStatus(
  rootDir: string,
  content: Content,
): ContentStatus {
  const repoRoot = path.dirname(rootDir);
  const item = (
    label: string,
    relative: string,
    published: boolean,
    members: string[] = [],
    owner?: string,
  ): ItemStatus => {
    const full = path.join(rootDir, relative);
    const lines = existsSync(full)
      ? placeholderLines(readFileSync(full, "utf8"))
      : [];
    return {
      label,
      file: path.posix.join(path.basename(rootDir), relative),
      published,
      todo: lines.length
        ? [
            `placeholder text on ${plural(lines.length, "line")} ${lines.join(", ")}`,
          ]
        : [],
      with: members.filter((m) => m !== owner),
    };
  };

  const home = content.collective
    ? item("Home page", "collective.md", content.collective.published)
    : null;

  const members = content.members.map((member): MemberStatus => {
    const profile = item(
      "Profile",
      `members/${member.slug}.md`,
      member.published,
    );
    // A CV path points into public/: the placeholder PDF says so inside
    const cv = member.links.cv;
    if (cv?.startsWith("/")) {
      const pdf = path.join(repoRoot, "public", cv);
      if (
        existsSync(pdf) &&
        readFileSync(pdf).toString("latin1").includes(PLACEHOLDER_CV)
      ) {
        profile.todo.push(`the CV (public${cv}) is still the placeholder PDF`);
      }
    }
    const cellarData = content.cellars.find((c) => c.member === member.slug);
    const cellar = cellarData
      ? item(
          `Cellar (${cellarData.wines.length} ${plural(cellarData.wines.length, "wine")})`,
          `members/${member.slug}/cellar/${CELLAR_FILE}`,
          cellarData.published,
        )
      : null;
    if (cellar && !member.spaces?.includes("cellar")) {
      cellar.todo.push(
        `not shown: add "cellar" to spaces in content/members/${member.slug}.md`,
      );
    }
    return {
      slug: member.slug,
      name: member.name,
      profile,
      notFilledIn: notFilledIn(member),
      projects: content.projects
        .filter((p) => p.members.includes(member.slug))
        .map((p) =>
          item(
            `Project "${p.title}"`,
            `projects/${p.slug}.md`,
            p.published,
            p.members,
            member.slug,
          ),
        ),
      achievements: content.achievements
        .filter((a) => a.members.includes(member.slug))
        .map((a) =>
          item(
            `Achievement "${a.title}"`,
            `achievements/${a.slug}.md`,
            a.published,
            a.members,
            member.slug,
          ),
        ),
      recipes: content.recipes
        .filter((r) => r.member === member.slug)
        .map((r) =>
          item(
            `Recipe "${r.title}"`,
            `members/${member.slug}/kitchen/${r.slug}.md`,
            r.published,
          ),
        ),
      cellar,
    };
  });

  return { home, members };
}

/** Every item in the report, once (joint items appear under each member) */
function allItems(status: ContentStatus): ItemStatus[] {
  const byFile = new Map<string, ItemStatus>();
  const items = [
    ...(status.home ? [status.home] : []),
    ...status.members.flatMap((m) => [
      m.profile,
      ...m.projects,
      ...m.achievements,
      ...m.recipes,
      ...(m.cellar ? [m.cellar] : []),
    ]),
  ];
  for (const i of items) byFile.set(i.file, i);
  return [...byFile.values()];
}

/**
 * Published items that still have something to do. `content:check` fails
 * on these, so placeholder text can never reach the live site.
 */
export function publishProblems(status: ContentStatus): string[] {
  return allItems(status)
    .filter((i) => i.published && i.todo.length)
    .map(
      (i) =>
        `${i.file} → published: true, but ${i.todo.join("; ")}. Finish it, or set published: false`,
    );
}

const icon = (i: ItemStatus) =>
  i.published ? (i.todo.length ? "✖" : "✔") : "○";

function describe(i: ItemStatus): string {
  const state = i.published
    ? i.todo.length
      ? "published, but not finished"
      : "published"
    : i.todo.length
      ? "draft"
      : "draft, ready to publish when you are";
  const joint = i.with.length ? `, joint with ${i.with.join(", ")}` : "";
  const todo = i.todo.length ? `\n        to do: ${i.todo.join("; ")}` : "";
  return `  ${icon(i)} ${i.label} (${state}${joint})\n        ${i.file}${todo}`;
}

/** The report printed by `npm run content:status` */
export function formatStatus(status: ContentStatus): string {
  const out: string[] = [
    "Content status   ✔ published   ○ draft (only visible locally)   ✖ needs fixing",
    "",
  ];
  if (status.home) {
    out.push(
      "Home page: publishing it is a whole-family decision",
      describe(status.home),
      "",
    );
  }
  for (const m of status.members) {
    out.push(`${m.name} (${m.slug})`, describe(m.profile));
    if (m.notFilledIn.length) {
      out.push(`        not filled in yet: ${m.notFilledIn.join(", ")}`);
    }
    const sections: [string, ItemStatus[]][] = [
      ["projects", m.projects],
      ["achievements", m.achievements],
      ["recipes", m.recipes],
    ];
    for (const [name, list] of sections) {
      if (list.length) out.push(...list.map(describe));
      else if (name !== "recipes") out.push(`  ○ No ${name} yet`);
    }
    if (m.cellar) out.push(describe(m.cellar));
    out.push("");
  }
  const left = allItems(status).filter(
    (i) => !i.published || i.todo.length,
  ).length;
  out.push(
    left
      ? `${left} ${plural(left, "file")} still to finish or publish. See CONTRIBUTING, "Ready to publish".`
      : "Everything is published. 🚀",
  );
  return out.join("\n");
}
