# Architecture Decision Records (ADRs)

An ADR is a short note that captures **one** significant decision: the context, what we chose, and the consequences. ADRs help anyone joining later understand _why_ the project is the way it is.

## When to write one

- Choosing or replacing a framework, library, service or hosting provider
- Changing the content model or folder structure
- Any decision someone might later ask "why did we do it this way?"

## How

1. Copy [`0000-template.md`](0000-template.md) to `NNNN-short-title.md` (next number).
2. Fill it in with status **Proposed** and open a PR.
3. Once agreed, set status to **Accepted** and merge.
4. Never delete an ADR. If a decision changes, write a new one and mark the old one **Superseded by NNNN**.

## Index

| #    | Title                                                                                    | Status                     |
| ---- | ---------------------------------------------------------------------------------------- | -------------------------- |
| 0001 | [Record architecture decisions](0001-record-architecture-decisions.md)                   | Accepted                   |
| 0002 | [Static site with Next.js and Git-based content](0002-static-site-nextjs-git-content.md) | Accepted                   |
| 0003 | [Host on AWS (S3 + CloudFront, managed with CDK)](0003-hosting-on-aws.md)                | Accepted                   |
| 0004 | [Toolchain and quality gates](0004-toolchain-and-quality-gates.md)                       | Accepted                   |
| 0005 | [Content pipeline: Markdown files, own loader, published flag](0005-content-pipeline.md) | Accepted                   |
| 0006 | [Member hubs and spaces](0006-member-hubs-and-spaces.md)                                 | Accepted (amended by 0007) |
| 0007 | [Standard member tabs and achievements](0007-standard-member-tabs-and-achievements.md)   | Accepted                   |
| 0008 | [Custom domain: casacalderon.dev on Route 53](0008-custom-domain.md)                     | Accepted                   |
| 0009 | [Cellar space, synced from a Google Sheet](0009-cellar-space-from-google-sheets.md)      | Accepted                   |
