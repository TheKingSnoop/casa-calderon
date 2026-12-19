# 0007 · Standard member tabs and achievements

- **Status:** Accepted
- **Date:** 2026-11-30
- **Deciders:** Israel, Cris, Marcy, Benjamin (sibling showcase feedback)
- **Amends:** [ADR-0006](0006-member-hubs-and-spaces.md) (Projects is no longer an optional space)

## Context

At the showcase, everyone liked the hub layout on Israel's page and asked for two things:

1. **The same tabs for every member,** not only Israel: Profile, Projects and a new Achievements tab. Other tabs (Kitchen, Photos, Training…) stay optional.
2. **A place for achievements:** certificates, awards from sporting events and other accolades, each with room to tell the story (why we did it, what was hard, what's next).

Certifications already live in each member file (`certifications:`) as a simple list for the CV. We want to keep that list, so the CV stays a quick summary.

## Options considered

1. **Achievements as a list in each member file** (like `certifications`): simple, but no room for a story, no shareable page per achievement, and joint (team) achievements would be duplicated.
2. **Achievements as their own collection** (`content/achievements/<slug>.md`, like projects): one file per achievement with a Markdown story, joint achievements credit several members, and each one gets its own page.
3. **Move certifications into achievements** as the single source: no duplication, but the CV list would depend on everyone writing a story file for every certificate.

## Decision

- **Standard tabs:** every developer member (`kind: core`) gets **Profile | Projects | Achievements**. Projects moves off the profile into its tab for everyone. `spaces:` now only holds optional extras, shown after the standard tabs.
- **Option 2** for achievements: `content/achievements/<slug>.md` with `members`, `type` (`certification`, `award`, `sport`, `academic`, `other`), `date`, `issuer`, optional `url` and `image`, `published`, and the story as the body.
  - Pages: a family page `/achievements/` (header link, filters by member and type, like `/projects/`), a page per achievement, and each member's Achievements tab.
  - Joint achievements are credited like joint projects: unpublished members are counted, not named.
- **Certifications stay in the member file** (not option 3). A certification can link to its story with an optional `story: <achievement-slug>`, checked at build time (the achievement exists, is a certification and belongs to that member).
- **Home page:** no "Recent achievements" section for now, and the "Built together" section (FR-5) is removed. Both will be re-assessed in M4. _(Update 2026-12-18: re-assessed. "Recent achievements" was added (FR-54); "Built together" stays out, as the family prefers a hand-picked "Featured work".)_

## Consequences

- Every member page has the same shape, so siblings can start from a familiar layout and add optional tabs later.
- Certificates with a story exist in two places (the CV list and the achievement), linked explicitly rather than by matching names, so a renamed title can't silently break the link.
- Achievement photos (a medal, a certificate, an event) follow the usual rules: `npm run images`, and consent from anyone else in the picture. Sporting results can reveal a club, a town or a schedule, so each member decides what to share.
- Built in two PRs: the standard tabs first, then achievements.
