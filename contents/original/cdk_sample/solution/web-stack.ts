import * as cdk from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';
import { StageStackProps } from '../stacks/types';

export class WebStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: StageStackProps) {
    super(scope, id, props);

    new s3.Bucket(this, 'WebAssetsBucket', {
      bucketName: `cdk-sample-${props.stage}-web-assets`,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
      versioned: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    cdk.Tags.of(this).add('stage', props.stage);
    cdk.Tags.of(this).add('layer', 'web');
  }
}
