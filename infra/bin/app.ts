#!/usr/bin/env node
import { App } from "aws-cdk-lib";
import { CertificateStack } from "../lib/certificate-stack";
import { config } from "../lib/config";
import { SiteStack } from "../lib/site-stack";

const app = new App();
const { domain } = config;

// Custom domain, step 2 in config.ts: the certificate (us-east-1 only, as
// CloudFront requires). Only exists once the domain is registered.
if (domain.hostedZoneId) {
  new CertificateStack(app, "CasaCalderonCertificate", {
    env: { account: config.account, region: "us-east-1" },
    description: "Casa Calderon HTTPS certificate for CloudFront (us-east-1)",
    terminationProtection: true,
    tags: config.tags,
    domainName: domain.name,
    hostedZoneId: domain.hostedZoneId,
    resourceTags: config.tags,
  });
}

new SiteStack(app, "CasaCalderonSite", {
  // Explicit account + region: the stack can only ever deploy to aws-calderon in
  // London, whichever credentials happen to be active.
  env: { account: config.account, region: config.region },
  description:
    "Casa Calderon static site: S3 + CloudFront + GitHub OIDC deploy role",
  // Blocks `cdk destroy` / stack deletion until protection is turned off on purpose.
  terminationProtection: true,
  // Tag the CloudFormation stack itself (SiteStack also tags every resource).
  tags: config.tags,
  githubRepo: config.githubRepo,
  githubOidcRepo: config.githubOidcRepo,
  deployBranch: config.deployBranch,
  resourceTags: config.tags,
  // Custom domain, step 3 in config.ts: only once the certificate exists.
  domain:
    domain.hostedZoneId && domain.certificateArn
      ? {
          name: domain.name,
          hostedZoneId: domain.hostedZoneId,
          certificateArn: domain.certificateArn,
        }
      : undefined,
});
