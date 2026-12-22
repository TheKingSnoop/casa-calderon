import { App } from "aws-cdk-lib";
import { Match, Template } from "aws-cdk-lib/assertions";
import { beforeAll, describe, expect, it } from "vitest";
import { CertificateStack } from "../lib/certificate-stack";
import { config } from "../lib/config";
import { SiteStack } from "../lib/site-stack";

// Made-up identifiers: the tests only check how they're wired together.
const domain = {
  name: "casacalderon.dev",
  hostedZoneId: "Z0000000TESTZONE",
  certificateArn:
    "arn:aws:acm:us-east-1:804450520614:certificate/00000000-0000-0000-0000-000000000000",
};

let cert: Template;
let site: Template;

beforeAll(() => {
  // One App per stack: an App can only be synthesized once.
  cert = Template.fromStack(
    new CertificateStack(new App(), "TestCertificate", {
      env: { account: config.account, region: "us-east-1" },
      domainName: domain.name,
      hostedZoneId: domain.hostedZoneId,
      resourceTags: config.tags,
    }),
  );
  site = Template.fromStack(
    new SiteStack(new App(), "TestSiteWithDomain", {
      env: { account: config.account, region: config.region },
      githubRepo: config.githubRepo,
      githubOidcRepo: config.githubOidcRepo,
      deployBranch: config.deployBranch,
      resourceTags: config.tags,
      domain,
    }),
  );
});

describe("certificate stack (us-east-1)", () => {
  it("covers the apex and www, validated through DNS in our zone", () => {
    cert.hasResourceProperties("AWS::CertificateManager::Certificate", {
      DomainName: "casacalderon.dev",
      SubjectAlternativeNames: ["www.casacalderon.dev"],
      ValidationMethod: "DNS",
      DomainValidationOptions: Match.arrayWith([
        { DomainName: "casacalderon.dev", HostedZoneId: domain.hostedZoneId },
      ]),
      Tags: Match.arrayWith([{ Key: "project", Value: "casa-calderon" }]),
    });
  });

  it("only lets Amazon issue certificates for the domain (CAA)", () => {
    cert.hasResourceProperties("AWS::Route53::RecordSet", {
      Type: "CAA",
      Name: "casacalderon.dev.",
      ResourceRecords: ['0 issue "amazon.com"'],
    });
  });

  it("doesn't need CDK bootstrapping in us-east-1", () => {
    // The default synthesizer adds a rule that checks the bootstrap version.
    expect(cert.toJSON().Rules?.CheckBootstrapVersion).toBeUndefined();
  });
});

describe("site stack with the domain", () => {
  it("serves the apex and www with the us-east-1 certificate", () => {
    site.hasResourceProperties("AWS::CloudFront::Distribution", {
      DistributionConfig: Match.objectLike({
        Aliases: ["casacalderon.dev", "www.casacalderon.dev"],
        ViewerCertificate: {
          AcmCertificateArn: domain.certificateArn,
          SslSupportMethod: "sni-only",
          MinimumProtocolVersion: "TLSv1.2_2021",
        },
      }),
    });
  });

  it("points the apex and www at CloudFront for IPv4 and IPv6", () => {
    for (const name of ["casacalderon.dev.", "www.casacalderon.dev."]) {
      for (const type of ["A", "AAAA"]) {
        site.hasResourceProperties("AWS::Route53::RecordSet", {
          Name: name,
          Type: type,
          HostedZoneId: domain.hostedZoneId,
          AliasTarget: Match.objectLike({
            DNSName: {
              "Fn::GetAtt": [
                Match.stringLikeRegexp("^SiteDistribution"),
                "DomainName",
              ],
            },
          }),
        });
      }
    }
    site.resourceCountIs("AWS::Route53::RecordSet", 4);
  });

  it("reports the custom domain as the site URL", () => {
    site.hasOutput("SiteUrl", { Value: "https://casacalderon.dev" });
  });
});

describe("site stack without a domain", () => {
  it("has no aliases or DNS records (today's setup)", () => {
    const app = new App();
    const plain = Template.fromStack(
      new SiteStack(app, "TestSitePlain", {
        env: { account: config.account, region: config.region },
        githubRepo: config.githubRepo,
        githubOidcRepo: config.githubOidcRepo,
        deployBranch: config.deployBranch,
        resourceTags: config.tags,
      }),
    );
    plain.resourceCountIs("AWS::Route53::RecordSet", 0);
    plain.hasResourceProperties("AWS::CloudFront::Distribution", {
      DistributionConfig: Match.objectLike({ Aliases: Match.absent() }),
    });
  });
});
