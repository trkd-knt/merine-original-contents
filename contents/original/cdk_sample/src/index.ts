import * as cdk from 'aws-cdk-lib';
import { ApiStack, DbStack, StageName, WebStack } from '../stacks';

const app = new cdk.App();

const stage = (app.node.tryGetContext('stage') ?? process.env.STAGE ?? 'dev') as StageName;

new WebStack(app, `CdkSampleWeb-${stage}`, {
  stage,
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT || '123456789012',
    region: process.env.CDK_DEFAULT_REGION || 'ap-northeast-1',
  },
});

new ApiStack(app, `CdkSampleApi-${stage}`, {
  stage,
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT || '123456789012',
    region: process.env.CDK_DEFAULT_REGION || 'ap-northeast-1',
  },
});

new DbStack(app, `CdkSampleDb-${stage}`, {
  stage,
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT || '123456789012',
    region: process.env.CDK_DEFAULT_REGION || 'ap-northeast-1',
  },
});
