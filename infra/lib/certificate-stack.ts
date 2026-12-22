import {
  CfnOutput,
  CliCredentialsStackSynthesizer,
  Stack,
  Tags,
  type StackProps,
} from "aws-cdk-lib";
import * as acm from "aws-cdk-lib/aws-certificatemanager";
import * as route53 from "aws-cdk-lib/aws-route53";
import type { Construct } from "constructs";

export interface CertificateStackProps extends StackProps {
  /** The apex domain, e.g. "casacalderon.dev" */
  readonly domainName: string;
  /** The hosted zone Route 53 created when the domain was registered */
  readonly hostedZoneId: string;
  /** Tags added to every taggable resource */
  readonly resourceTags: Record<string, string>;
}

/**
 * The HTTPS certificate for the custom domain (ADR-0008).
 *
 * CloudFront only accepts certificates from us-east-1, so this is a small
 * stack of its own in that region. Everything else stays in London.
 *
 * Free: public ACM certificates cost nothing and renew themselves, as long as
 * the DNS validation records below stay in place.
 */
export class CertificateStack extends Stack {
  readonly certificate: acm.ICertificate;

  constructor(scope: Construct, id: string, props: CertificateStackProps) {
    super(scope, id, {
      ...props,
      // Deploy with the CLI's own (admin SSO) credentials instead of CDK's
      // bootstrap roles. This stack has no assets, so us-east-1 doesn't need
      // `cdk bootstrap`: no CDKToolkit stack, bucket or roles there.
      synthesizer: new CliCredentialsStackSynthesizer(),
    });

    for (const [key, value] of Object.entries(props.resourceTags)) {
      Tags.of(this).add(key, value);
    }

    // Route 53 records are global, so the zone can be used from any region.
    const zone = route53.HostedZone.fromHostedZoneAttributes(this, "Zone", {
      zoneName: props.domainName,
      hostedZoneId: props.hostedZoneId,
    });

    // CAA: only Amazon may issue certificates for this domain. If anyone
    // tricked another certificate authority, it would have to refuse. Free.
    const caa = new route53.CaaAmazonRecord(this, "CaaAmazon", { zone });

    // One certificate for the apex and www. DNS validation: CloudFormation
    // adds the validation records to the zone and waits until ACM issues it
    // (usually a few minutes).
    const certificate = new acm.Certificate(this, "SiteCertificate", {
      domainName: props.domainName,
      subjectAlternativeNames: [`www.${props.domainName}`],
      validation: acm.CertificateValidation.fromDns(zone),
    });
    certificate.node.addDependency(caa);
    this.certificate = certificate;

    // Copy this into config.domain.certificateArn (step 3 in config.ts).
    new CfnOutput(this, "CertificateArn", {
      value: certificate.certificateArn,
    });
  }
}
