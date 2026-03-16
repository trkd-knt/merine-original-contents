import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import { Construct } from 'constructs';
import { StageStackProps } from '../stacks/types';

export class DbStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: StageStackProps) {
    super(scope, id, props);

    const isFeature = props.stage === 'feature';

    const table = new dynamodb.Table(this, 'AppTable', {
      tableName: `cdk-sample-${props.stage}-app-table`,
      partitionKey: { name: 'pk', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      pointInTimeRecovery: !isFeature,
      removalPolicy: isFeature ? cdk.RemovalPolicy.DESTROY : cdk.RemovalPolicy.RETAIN,
    });

    cdk.Tags.of(table).add('stage', props.stage);
    cdk.Tags.of(table).add('layer', 'db');
  }
}
