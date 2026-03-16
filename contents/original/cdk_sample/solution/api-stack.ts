import * as cdk from 'aws-cdk-lib';
import * as apigwv2 from 'aws-cdk-lib/aws-apigatewayv2';
import { Construct } from 'constructs';
import { StageStackProps } from '../stacks/types';

export class ApiStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: StageStackProps) {
    super(scope, id, props);

    new apigwv2.CfnApi(this, 'HttpApi', {
      name: `cdk-sample-${props.stage}-http-api`,
      protocolType: 'HTTP',
    });

    cdk.Tags.of(this).add('stage', props.stage);
    cdk.Tags.of(this).add('layer', 'api');
  }
}
