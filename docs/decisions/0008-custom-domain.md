# 0008 · Custom domain: casacalderon.dev on Route 53

- **Status:** Accepted
- **Date:** 2026-12-21
- **Deciders:** Israel, Cris, Marcy, Benjamin

## Context

The site has lived on `https://d2ea5d75wlmb93.cloudfront.net` since M1. Launch (M5) needs a real address that people can remember and say out loud. It also has to be the canonical address for search engines, and the contact form (later) needs it, because email the site sends has to come from our own domain.

The domain is the site's **first recurring cost**, so it needs Israel's OK (Q4). Constraints:

- Keep the cost low and predictable.
- Keep the owner's details private: registering a domain needs a name, an address and a phone number (NFR-6).
- Keep everything in code where we can (NFR-9).

Candidates checked on 2026-12-21:

| Domain                        | Status                                  | Price/year (Route 53) |
| ----------------------------- | --------------------------------------- | --------------------- |
| `casacalderon.com`            | Taken (since 2004)                      |                       |
| `casacalderon.dev`            | Available                               | $17                   |
| `calderon.family`             | Available                               | $43                   |
| `casa-calderon.com` / `.dev`  | Available                               | $16 / $17             |
| `calderoncode.com`            | Taken (since 2013)                      |                       |
| `calderonscode.com` / `.dev`  | Available                               | $16 / $17             |
| `casacalderon.bo` / `.com.bo` | Available, but only through NIC Bolivia | Not checked           |

## Options considered

1. **Name:**
   - **`casacalderon.dev`:** the site's name exactly, no hyphen, suits a family of developers. Browsers only open `.dev` over HTTPS (the whole extension is on the HSTS preload list), which we do anyway.
   - **`.bo`:** a lovely nod to Bolivia. But Route 53 doesn't sell it, and the registry's WHOIS shows the owner's name, street address and phone number publicly, with no privacy option that we could find.
   - **Hyphenated names:** easy to mistype or forget, and the unhyphenated `.com` belongs to someone else.
   - **`calderon.family`:** about two and a half times the price.
2. **Registrar:**
   - **Route 53:** one account and one bill. Registering creates the hosted zone CDK uses. WHOIS privacy protection for `.dev`.
   - **A cheaper registrar** (for example Cloudflare at cost): a few dollars less per year, but DNS and the domain would live outside AWS, and the project is partly about learning AWS.
3. **Certificate in us-east-1:** CloudFront only accepts ACM certificates from `us-east-1`; the rest of the site is in `eu-west-2`.
   - **CDK `crossRegionReferences`:** one deploy, but marked experimental, and it adds a Lambda-backed custom resource and SSM parameters in both regions.
   - **A separate certificate stack, with its ARN copied into `config.ts`:** one extra small PR, no extra moving parts.
4. **www:** serve both addresses, or redirect `www.` to the apex. One address is better for search engines.

## Decision

**`casacalderon.dev`, registered in Route 53** with privacy protection, auto-renew and the transfer lock on. **The apex is the canonical address**; `www.` redirects to it with a 301, done in the existing CloudFront Function.

In CDK:

- **`CasaCalderonCertificate`** (us-east-1): an ACM certificate for the apex and `www.`, validated through DNS, plus a **CAA record** so that only Amazon may issue certificates for the domain. It uses `CliCredentialsStackSynthesizer`: it has no assets, so us-east-1 needs no `cdk bootstrap`.
- **`CasaCalderonSite`** (eu-west-2): the domain names and the certificate on the distribution, plus `A` and `AAAA` alias records for the apex and `www.`.
- **The hosted zone** is the one Route 53 creates at registration, imported by ID (`config.domain.hostedZoneId`), like the other account baseline items. Creating a second zone in CDK would mean moving the name servers and paying for two zones.

It's switched on in three steps, each needing the value the previous one creates:

1. Register the domain.
2. Set `hostedZoneId`, then deploy.
3. Set `certificateArn`, then deploy.

After that, a site PR changes `siteConfig.url` and the live tests.

## Consequences

- **Cost:**
  - Registration: $17 a year.
  - Hosted zone: $0.50 a month, about $6 a year.
  - Free: the certificate (auto-renewing), alias queries to CloudFront, and the domain names on CloudFront.
  - **Total: about $23 a year**, the site's first recurring cost (NFR-8).
- **The old `*.cloudfront.net` address keeps working.** Canonical URLs and the sitemap point to the domain, so search engines index that. Redirecting the old address as well is possible later.
- **Renewal is automatic.** If the payment card expires, the domain can lapse and be taken. Keep the account's billing details current; Route 53 emails before renewal.
- **The ACM certificate renews itself** only while its DNS validation records stay in the zone. Don't delete them.
- **Unlocks:**
  - Google Search Console, verified with a DNS TXT record.
  - The contact form, which can then send from the domain via SES.
- **Revisit:** whether to redirect the cloudfront.net address, and `.bo` if Bolivia ever offers WHOIS privacy.
