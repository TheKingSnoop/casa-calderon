# Infrastructure (AWS CDK)

The AWS resources that host Casa Calderon, defined in TypeScript with the [AWS CDK](https://docs.aws.amazon.com/cdk/v2/guide/home.html). The decision behind this setup is in [ADR-0003](../docs/decisions/0003-hosting-on-aws.md).

- **Account:** `aws-calderon` (`804450520614`)
- **Region:** `eu-west-2` (London), except the certificate in `us-east-1`
- **Stacks:** `CasaCalderonSite` (eu-west-2) and, once the domain is registered, `CasaCalderonCertificate` (us-east-1; [ADR-0008](../docs/decisions/0008-custom-domain.md))

## What gets created

```mermaid
flowchart LR
  V[Visitor] -->|DNS| R53[Route 53<br/>casacalderon.dev]
  R53 --> CF
  V -->|HTTPS| CF[CloudFront distribution]
  ACM[ACM certificate<br/>us-east-1] -.-> CF
  CF --> FN[CloudFront Function<br/>url-rewrite.js]
  CF --> HP[Response headers policy<br/>CSP, HSTS, ...]
  CF -->|Origin Access Control<br/>signed requests| S3[(S3 bucket<br/>private)]
  GH[GitHub Actions<br/>main branch only] -->|OIDC token| OIDC[IAM OIDC provider]
  OIDC --> R[IAM deploy role]
  R -->|s3 sync| S3
  R -->|invalidate cache| CF
```

| Resource                                  | Why it exists                                                                                                                                                                                   | Cost                                               |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| **S3 bucket** (private)                   | Stores the static files from `next build` (`out/`). Public access blocked; HTTPS-only; encrypted with SSE-S3                                                                                    | Pennies at most (a few MB)                         |
| **Origin Access Control** + bucket policy | Only _this_ CloudFront distribution can read the bucket, using signed requests                                                                                                                  | Free                                               |
| **CloudFront distribution**               | HTTPS, global cache, gzip/brotli, HTTP/2 + 3. `PriceClass_100` (Europe + North America edges)                                                                                                   | Free tier (1 TB transfer / 10M requests per month) |
| **CloudFront Function** `url-rewrite.js`  | `www.` → 301 to the apex; `/members/israel/` → `.../index.html`; `/members/israel` → 301 to the trailing-slash URL                                                                              | Free tier (2M invocations per month)               |
| **Response headers policy**               | Security headers: CSP, HSTS (1 year), `X-Content-Type-Options`, `X-Frame-Options: DENY`, Referrer & Permissions policy                                                                          | Free                                               |
| **ACM certificate** (us-east-1)           | HTTPS for `casacalderon.dev` and `www.`, DNS-validated; renews itself while its validation records stay in the zone. Its own stack, because CloudFront only accepts us-east-1 certificates      | Free                                               |
| **CAA record**                            | Only Amazon may issue certificates for the domain                                                                                                                                               | Free                                               |
| **DNS alias records** (A + AAAA)          | Point the apex and `www.` at CloudFront (IPv4 + IPv6)                                                                                                                                           | Free (alias queries to CloudFront aren't charged)  |
| **IAM OIDC provider** (GitHub)            | Lets GitHub Actions prove its identity to AWS, so there are **no stored AWS keys**                                                                                                              | Free                                               |
| **IAM deploy role**                       | Assumable **only** by workflows on `TheKingSnoop/casa-calderon` `main` (matched by immutable repo ID). Can only list/get/put/delete objects in the site bucket and invalidate this distribution | Free                                               |

Every taggable resource gets `project=casa-calderon` for Cost Explorer.

### Safety settings

- **Termination protection** is on: the stack can't be deleted until someone turns it off on purpose.
- **The bucket is retained** if the stack is ever deleted.
- **`requireApproval: broadening`** (in `cdk.json`): `cdk deploy` stops and asks before adding any IAM permission or security-group change.
- **Explicit account + region**: the stack can't accidentally deploy to another account.
- **CDK CLI telemetry is disabled** (`cli-telemetry: false` in `cdk.json`).

### Notes and trade-offs

- **Security header values live in `lib/security-headers.ts`.** The local end-to-end test server (`scripts/serve-static.ts`) imports the same file, so the tests run under the exact production CSP. Change headers there, never inline in the stack.
- **Redirects keep the query string.** `/projects?member=marcy` → `/projects/?member=marcy` (fixed in M3; earlier versions dropped it).
- **CSP allows `'unsafe-inline'` scripts.** Next.js static export inlines small bootstrap scripts, and without a server we can't add per-request nonces. Everything else is locked to `'self'`. Revisit if we add hashes at build time.
- **GitHub uses the _immutable subject_ format for this repo.** The OIDC `sub` claim is `repo:TheKingSnoop@138521589/casa-calderon@1456781007:ref:refs/heads/main` (owner and repo **numeric IDs**), not `repo:TheKingSnoop/casa-calderon:...`. IDs are never reused, so a deleted or renamed repo recreated under the same name can't assume our role. The value lives in `lib/config.ts` (`githubOidcRepo`). If deploys fail with `Not authorized to perform sts:AssumeRoleWithWebIdentity`, compare it with `gh api repos/TheKingSnoop/casa-calderon/actions/oidc/customization/sub`, or look up the failed `AssumeRoleWithWebIdentity` event in CloudTrail (its `userName` is the exact `sub` GitHub sent).
- **The GitHub OIDC provider is account-wide.** AWS allows only one per URL. Any other project in this account that deploys from GitHub should reference this provider instead of creating its own.
- **Missing pages:** S3 answers `403` for files that don't exist (we deliberately don't grant `ListBucket` to CloudFront), so `403` and `404` both show `/404.html` with status `404`.

## Commands

Run from `infra/` (or from the repo root as `npm run infra:<name>`). You need Node 26 (`.nvmrc`) and, for anything that talks to AWS, a valid SSO session. One login covers both profiles below:

```bash
aws sso login --sso-session casa-calderon
```

### Two AWS profiles (least privilege)

| Profile                  | Identity Center role  | Use it for                                                       |
| ------------------------ | --------------------- | ---------------------------------------------------------------- |
| `casa-calderon-readonly` | `ReadOnlyAccess`      | **Default.** Checks: who am I, what's deployed, billing, diffs   |
| `casa-calderon`          | `AdministratorAccess` | Only for changes: `deploy`, `bootstrap`, and the change-set diff |

The read-only role can't write anything, and it **can't assume CDK's deploy roles**, so CDK can't be used to get around it. Tested: an S3 upload returns `AccessDenied` and an EC2 dry-run returns `UnauthorizedOperation`.

| Command                  | Profile   | Talks to AWS?                  | What it does                                                                          |
| ------------------------ | --------- | ------------------------------ | ------------------------------------------------------------------------------------- |
| `npm run typecheck`      | none      | No                             | TypeScript check                                                                      |
| `npm test`               | none      | No                             | CDK assertion tests + CloudFront Function tests                                       |
| `npm run synth`          | none      | No                             | Generate the CloudFormation template into `cdk.out/`                                  |
| `npm run whoami`         | read-only | Read-only                      | Show which identity you're using                                                      |
| `npm run diff`           | read-only | Read-only                      | Template-only diff: code vs deployed (`--method=template`)                            |
| `npm run whoami:admin`   | admin     | Read-only                      | Check the admin profile works                                                         |
| `npm run diff:changeset` | admin     | Creates a temporary change set | Most accurate diff, incl. whether resources would be **replaced**. Use before deploys |
| `npm run bootstrap`      | admin     | **Yes** (one-time)             | Create CDK's helper stack (`CDKToolkit`) in `eu-west-2`                               |
| `npm run deploy`         | admin     | **Yes**                        | Create/update all stacks (shows the diff and asks before IAM changes)                 |

Every AWS command passes an explicit `--profile`, so nothing ever falls back to the `[default]` profile.

**Extra CDK flags** go after `--`, e.g. `npm run deploy -- --progress events`, or from the repo root `npm run infra:deploy -- --progress events`. (Before M3, the root shortcuts lacked a trailing `--`, so the inner `npm` silently swallowed such flags as its own options and **ran nothing**. If a deploy ever prints nothing, check the stack's `LastUpdatedTime` before assuming it worked.)

## Switching on the custom domain

Three steps ([ADR-0008](../docs/decisions/0008-custom-domain.md)), each needing a value the previous one creates. Nothing changes in AWS until step 2.

1. **Register** (pending, see the account baseline below) `casacalderon.dev` in the Route 53 console (Registered domains → Register). Turn on privacy protection, auto-renew and the transfer lock. Registration creates the hosted zone.
2. **Certificate:** put the zone's ID (Hosted zones → `casacalderon.dev`) in `config.domain.hostedZoneId`, open a PR, merge, then `npm run diff` and `npm run deploy`. This creates `CasaCalderonCertificate` in us-east-1 and waits until ACM has issued the certificate (usually a few minutes). The same deploy also updates the URL-rewrite function with the `www.` redirect, which was merged before the domain and is not yet deployed. Copy the `CertificateArn` output.
3. **Domain on CloudFront:** put the ARN in `config.domain.certificateArn`, open a PR, merge, then `npm run diff` and `npm run deploy`. Check `https://casacalderon.dev`, and that `https://www.casacalderon.dev` redirects. Then change `siteConfig.url` in the site (`src/lib/site.ts`) and the live tests.

The certificate stack uses `CliCredentialsStackSynthesizer`, so it deploys with your admin SSO session and **us-east-1 needs no `cdk bootstrap`** (it has no assets). Your session must stay valid for the whole deploy.

## Account baseline (console, not CDK)

Account-wide security settings were set up once in the console. They aren't part of this stack, because they belong to the account, not to the site:

| Setting                                 | Where                            | Notes                                                                                                                                                                                                                                                                                        |
| --------------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AWS Budgets: $1/month, alert > $0.01    | Billing → Budgets                | Email on any actual spend                                                                                                                                                                                                                                                                    |
| IAM user and role access to Billing     | Root user → Account              | Activated (2026-12). Without it, even `AdministratorAccess` gets "access denied" in Billing and Cost Management; the permission sets still decide who sees what                                                                                                                              |
| IAM Identity Center (org instance)      | eu-west-2                        | User `israel`, MFA every sign-in; permission sets `AdministratorAccess` (4h) and `ReadOnlyAccess` (8h)                                                                                                                                                                                       |
| IAM Access Analyzer: external access    | IAM → Access analyzer, eu-west-2 | **Free.** Flags anything shared outside the account. 0 findings (2026-11-23). Don't add "unused"/"internal" analyzers: they're **paid**                                                                                                                                                      |
| Domain `casacalderon.dev` + hosted zone | Route 53 → Registered domains    | **Pending:** registration failed twice (2026-12), AWS Support case open; nothing is charged until it goes through. **$17/year + $0.50/month.** Privacy protection, auto-renew and transfer lock on. Registering creates the hosted zone; CDK imports it by ID (`config.domain.hostedZoneId`) |
| CDK bootstrap (`CDKToolkit`)            | `npm run bootstrap`              | Its CloudFormation execution role uses `AdministratorAccess` (CDK default). **Deferred:** scope it down before anyone else gets infrastructure-deploy access (see Roadmap)                                                                                                                   |

## Files

```
infra/
├─ bin/app.ts                    # entry point: creates the stack with account/region/tags
├─ lib/config.ts                 # account, region, repo, branch, domain, tags
├─ lib/site-stack.ts             # the site's resources (commented section by section)
├─ lib/certificate-stack.ts      # the domain's certificate + CAA record (us-east-1)
├─ lib/functions/url-rewrite.js  # CloudFront Function code
├─ test/                         # Vitest tests (run in CI)
├─ cdk.json                      # how to run the app + CDK feature flags
└─ AGENTS.md                     # CDK's guidance for AI coding assistants
```
