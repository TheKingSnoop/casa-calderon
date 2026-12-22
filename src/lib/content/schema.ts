import { z } from "zod";

/**
 * Content schemas: the rules every file in content/ must follow.
 * See docs/decisions/0005-content-pipeline.md and CONTRIBUTING.md
 * ("Adding your content") for examples.
 *
 * Objects are *strict*: unknown keys (e.g. a typo like `linkdin:`) are errors,
 * not silently ignored.
 */

/** File names become URL slugs: lowercase letters, digits and hyphens. */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * "2026-11" or "2026-11-01". YAML turns an unquoted 2026-11-01 into a Date,
 * so accept that too and normalise it back to "YYYY-MM-DD".
 */
const isoDate = z.preprocess(
  (value) => (value instanceof Date ? value.toISOString().slice(0, 10) : value),
  z
    .string()
    .regex(
      /^\d{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/,
      'Use "YYYY-MM" or "YYYY-MM-DD", e.g. "2026-11"',
    ),
);

const nonEmpty = z.string().trim().min(1, "Must not be empty");

/** Paths to files in public/, e.g. "/images/israel/avatar.webp" */
const publicImagePath = z
  .string()
  .regex(/^\/images\/.+\.(png|jpe?g|webp|avif|svg)$/, {
    message: 'Must be a path like "/images/<your-slug>/photo.webp"',
  });

/** Base path of an image made by `npm run images` (no width or extension) */
const imageBasePath = z.string().regex(/^\/images\/[a-z0-9-]+\/[a-z0-9-]+$/, {
  message:
    'Use the base path printed by `npm run images`, e.g. "/images/site/cover" (no width or extension)',
});

/** A PDF in public/files/<slug>/, e.g. "/files/israel/cv.pdf" */
export const CV_PATH_PATTERN = /^\/files\/[a-z0-9-]+\/[a-z0-9-]+\.pdf$/;

/** Spaces a member can switch on (ADR-0006) */
export const SPACES = ["kitchen", "cellar", "photos", "training"] as const;
export type Space = (typeof SPACES)[number];

// ── Member ──────────────────────────────────────────────────────────────────

export const memberLinksSchema = z.strictObject({
  github: z.url().optional(),
  linkedin: z.url().optional(),
  website: z.url().optional(),
  /**
   * Your CV as a PDF: a path in public/ (checked at build time), or a URL.
   * Anything in public/ is reachable by URL even while your page is a draft,
   * so keep a placeholder there until you publish (see CONTRIBUTING.md).
   */
  cv: z
    .string()
    .refine(
      (value) =>
        CV_PATH_PATTERN.test(value) || z.url().safeParse(value).success,
      'Use a URL, or a path like "/files/<your-slug>/cv.pdf"',
    )
    .optional(),
  email: z.email().optional(),
});

export const memberFrontmatterSchema = z.strictObject({
  name: nonEmpty,
  /** core = developer members; family = e.g. parents (skills/projects optional) */
  kind: z.enum(["core", "family"]).default("core"),
  role: nonEmpty,
  tagline: nonEmpty.optional(),
  avatar: publicImagePath.optional(),
  /** Display order on the collective page (lower first) */
  order: z.int().min(0),
  /** Privacy sign-off (NFR-6): only `true` appears on the live site */
  published: z.boolean().default(false),
  /** e.g. "Available for freelance" */
  status: nonEmpty.optional(),
  skills: z
    .array(
      z.strictObject({ category: nonEmpty, items: z.array(nonEmpty).min(1) }),
    )
    .optional(),
  /** The CV (FR-12): newest first, in the order written */
  experience: z
    .array(
      z
        .strictObject({
          title: nonEmpty,
          org: nonEmpty,
          kind: z.enum(["work", "education", "achievement"]),
          /** Optional only when there's an `end`, e.g. a graduation date */
          start: isoDate.optional(),
          /** Omit for "present" */
          end: isoDate.optional(),
          /** e.g. "London, UK" or "Remote" */
          location: nonEmpty.optional(),
          /** One line about the role or the organisation */
          summary: nonEmpty.optional(),
          /** CV bullet points: what you did and achieved */
          highlights: z.array(nonEmpty).optional(),
        })
        .refine((item) => item.start || item.end, {
          message: "Add a start date, an end date, or both",
          path: ["start"],
        }),
    )
    .optional(),
  /** Spoken languages, e.g. { name: French, level: Intermediate } */
  languages: z
    .array(z.strictObject({ name: nonEmpty, level: nonEmpty.optional() }))
    .optional(),
  certifications: z
    .array(
      z.strictObject({
        name: nonEmpty,
        issuer: nonEmpty,
        /** Optional: when it was awarded */
        date: isoDate.optional(),
        /** Verification link, e.g. a Credly badge */
        url: z.url().optional(),
        /**
         * The achievement that tells the story behind it (its file name in
         * content/achievements/), shown as "Read the story" (FR-53)
         */
        story: z
          .string()
          .regex(
            SLUG_PATTERN,
            "Use the achievement's file name, e.g. aws-ai-practitioner",
          )
          .optional(),
      }),
    )
    .optional(),
  /**
   * Optional extra tabs on this member's hub (FR-42, ADR-0006/0007), shown
   * after the standard ones (Profile, Projects) in the order listed:
   * "kitchen" (recipes in content/members/<slug>/kitchen/), "cellar" (wines
   * in content/members/<slug>/cellar/wines.json, ADR-0009), and "photos" and
   * "training", which are placeholder pages for now.
   */
  spaces: z.array(z.enum(SPACES)).optional(),
  /** "Beyond the code" (FR-16) */
  interests: z.array(nonEmpty).optional(),
  links: memberLinksSchema.default({}),
});

export type MemberFrontmatter = z.infer<typeof memberFrontmatterSchema>;

export type Member = MemberFrontmatter & {
  slug: string;
  /** Markdown body of the file */
  bio: string;
};

// ── Collective (content/collective.md: the home page) ───────────────────────

export const collectiveFrontmatterSchema = z
  .strictObject({
    /** Hero headline under the site name */
    tagline: nonEmpty.max(120, "Keep the tagline to 120 characters or fewer"),
    /** One or two sentences under the tagline */
    pitch: nonEmpty.max(300, "Keep the pitch to 300 characters or fewer"),
    /** "What we offer" (FR-4). Kept here while hidden; see `showServices` */
    services: z
      .array(z.strictObject({ title: nonEmpty, description: nonEmpty }))
      .min(1, "List at least one service")
      .optional(),
    /**
     * Show "What we offer" on the home page. Off until the family is ready
     * for client work (decided 2026-11-30); the site is a showcase first.
     */
    showServices: z.boolean().default(false),
    /** "Get in contact" (FR-6): text above the list of members */
    contact: nonEmpty.optional(),
    /**
     * The family's shared inbox, shown on /contact/ behind a "Show email"
     * button (never written into the HTML)
     */
    email: z.email().optional(),
    /**
     * Full-width hero photo, prepared with `npm run images`. `src` is the base
     * path without width/extension, e.g. "/images/site/cover"; the loader checks
     * the files exist.
     */
    cover: z
      .strictObject({
        src: imageBasePath,
        /** Optional dark-mode version, shown to visitors using dark mode */
        srcDark: imageBasePath.optional(),
        alt: nonEmpty.describe("Describe the photo for screen readers"),
        /** Describes the dark-mode photo, if it's a different scene from `src` */
        altDark: nonEmpty.optional(),
      })
      .refine((c) => !c.altDark || c.srcDark, {
        message: "altDark describes srcDark, so add srcDark too",
        path: ["altDark"],
      })
      .optional(),
    /** Family sign-off: only `true` replaces "Coming soon" on the live site */
    published: z.boolean().default(false),
  })
  .refine((c) => !c.showServices || c.services, {
    message: "showServices is true, so list at least one service",
    path: ["services"],
  });

export type Collective = z.infer<typeof collectiveFrontmatterSchema> & {
  /** Markdown body: "Our story" (FR-7) */
  story: string;
};

// ── Project ─────────────────────────────────────────────────────────────────

export const projectFrontmatterSchema = z
  .strictObject({
    title: nonEmpty,
    /** One-liner for cards */
    summary: nonEmpty.max(160, "Keep the summary to 160 characters or fewer"),
    /** Member slugs (file names in content/members). 2+ = joint project */
    members: z.array(nonEmpty).min(1, "List at least one member"),
    type: z.enum(["professional", "personal"]),
    /** Under NDA: describe at a high level, no code/demo links (FR-23) */
    confidential: z.boolean().default(false),
    tech: z.array(nonEmpty).default([]),
    links: z
      .strictObject({
        repo: z.url().optional(),
        live: z.url().optional(),
        caseStudy: z.url().optional(),
      })
      .optional(),
    images: z
      .array(
        z.strictObject({
          src: publicImagePath,
          alt: nonEmpty.describe("Describe the image for screen readers"),
        }),
      )
      .optional(),
    date: isoDate,
    /** Show on the collective page */
    featured: z.boolean().default(false),
    /** Privacy sign-off (NFR-6): only `true` appears on the live site */
    published: z.boolean().default(false),
  })
  .superRefine((project, ctx) => {
    if (project.confidential && project.links) {
      ctx.addIssue({
        code: "custom",
        path: ["links"],
        message: "Confidential projects can't have repo/live/case-study links",
      });
    }
  });

export type ProjectFrontmatter = z.infer<typeof projectFrontmatterSchema>;
export type ProjectType = ProjectFrontmatter["type"];

export type Project = ProjectFrontmatter & {
  slug: string;
  /** Markdown body: problem, approach, outcome */
  body: string;
};

// ── Recipe (content/members/<slug>/kitchen/<recipe>.md) ─────────────────────

export const recipeFrontmatterSchema = z.strictObject({
  title: nonEmpty,
  /** When it was made, e.g. 2026-11-25 */
  date: isoDate,
  /** One line for the Kitchen page cards (optional) */
  summary: nonEmpty
    .max(160, "Keep the summary to 160 characters or fewer")
    .optional(),
  /** First photo is the main one. Made with `npm run images` */
  photos: z
    .array(
      z.strictObject({
        src: imageBasePath,
        alt: nonEmpty.describe("Describe the photo for screen readers"),
      }),
    )
    .default([]),
  /** Privacy sign-off (NFR-6): only `true` appears on the live site */
  published: z.boolean().default(false),
});

export type RecipeFrontmatter = z.infer<typeof recipeFrontmatterSchema>;

export type Recipe = RecipeFrontmatter & {
  slug: string;
  /** The member whose kitchen it's in */
  member: string;
  /** Markdown: "## Ingredients", "## Method", optionally more sections */
  body: string;
};

// ── Achievement (content/achievements/<slug>.md, ADR-0007) ──────────────────

export const ACHIEVEMENT_TYPES = [
  "certification",
  "award",
  "sport",
  "academic",
  "other",
] as const;
export type AchievementType = (typeof ACHIEVEMENT_TYPES)[number];

export const achievementFrontmatterSchema = z.strictObject({
  title: nonEmpty,
  /** Member slugs. 2+ = a joint achievement, e.g. a team award */
  members: z.array(nonEmpty).min(1, "List at least one member"),
  type: z.enum(ACHIEVEMENT_TYPES),
  /** When it happened. Optional: leave it out if you don't remember */
  date: isoDate.optional(),
  /** Who awarded it: an organisation, an event, a university */
  issuer: nonEmpty.optional(),
  /** One line for cards (optional) */
  summary: nonEmpty
    .max(160, "Keep the summary to 160 characters or fewer")
    .optional(),
  /** A link, e.g. to verify a certificate or see the results */
  url: z.url().optional(),
  /** A photo of the medal, certificate or event. Made with `npm run images` */
  image: z
    .strictObject({
      src: imageBasePath,
      alt: nonEmpty.describe("Describe the photo for screen readers"),
    })
    .optional(),
  /** Privacy sign-off (NFR-6): only `true` appears on the live site */
  published: z.boolean().default(false),
});

export type AchievementFrontmatter = z.infer<
  typeof achievementFrontmatterSchema
>;

export type Achievement = AchievementFrontmatter & {
  slug: string;
  /** Markdown: the story (why, what was hard, what's next) */
  body: string;
};

// ── Cellar (content/members/<slug>/cellar/wines.json, ADR-0009) ─────────────
//
// Written by `npm run cellar:sync` from the member's Google Sheet; don't edit
// the wines by hand (the next sync overwrites them). Only `published` is
// yours to change. Prices, quantities, where a bottle was bought and who it
// was shared with are never part of this file.

export const WINE_TYPES = [
  "red",
  "white",
  "rose",
  "sparkling",
  "fortified",
  "dessert",
] as const;
export type WineType = (typeof WINE_TYPES)[number];

const year = z
  .number()
  .int("Must be a whole year, e.g. 2026")
  .min(1900, "Must be a year from 1900")
  .max(2100, "Must be a year before 2100");

export const wineSchema = z
  .strictObject({
    /** From the name and vintage, e.g. "baron-de-ley-reserva-2021" */
    slug: z.string().regex(SLUG_PATTERN, "Must be a valid slug"),
    name: nonEmpty,
    producer: nonEmpty,
    /** A year, or "NV" (non-vintage) */
    vintage: z.union([year, z.literal("NV")]),
    type: z.enum(WINE_TYPES),
    /** The drinking window, in years */
    drinkFrom: year.optional(),
    drinkBy: year.optional(),
    grapes: nonEmpty.optional(),
    country: nonEmpty,
    region: nonEmpty.optional(),
    /** e.g. "750 ml" */
    bottleSize: nonEmpty.optional(),
    /** Alcohol by volume, in % */
    alcohol: z.number().min(0).max(25).optional(),
    styleNotes: nonEmpty.optional(),
    foodPairing: nonEmpty.optional(),
  })
  .refine(
    (wine) =>
      wine.drinkFrom === undefined ||
      wine.drinkBy === undefined ||
      wine.drinkFrom <= wine.drinkBy,
    { message: "drinkFrom must not be after drinkBy", path: ["drinkBy"] },
  );

export type Wine = z.infer<typeof wineSchema>;

export const cellarSchema = z
  .strictObject({
    /** Privacy sign-off (NFR-6): only `true` appears on the live site */
    published: z.boolean().default(false),
    /** When the wines last changed, e.g. "2026-12-21" */
    syncedAt: isoDate,
    /** In the order of the sheet */
    wines: z.array(wineSchema),
  })
  .superRefine((cellar, ctx) => {
    const seen = new Set<string>();
    cellar.wines.forEach((wine, index) => {
      if (seen.has(wine.slug)) {
        ctx.addIssue({
          code: "custom",
          path: ["wines", index, "slug"],
          message: `"${wine.slug}" appears twice: one row per wine (and vintage)`,
        });
      }
      seen.add(wine.slug);
    });
  });

export type CellarFile = z.infer<typeof cellarSchema>;

export type Cellar = CellarFile & {
  /** The member whose cellar it is */
  member: string;
};
