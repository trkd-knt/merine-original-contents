import * as cdk from 'aws-cdk-lib';

export type StageName = 'dev' | 'stg' | 'prod' | 'feature';

export interface StageStackProps extends cdk.StackProps {
  stage: StageName;
}
