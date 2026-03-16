const cdk = require('aws-cdk-lib');
const { Template } = require('aws-cdk-lib/assertions');
const { ApiStack, DbStack, WebStack } = require('../lib/stacks');

describe('SampleStack', () => {
  test('Web/API/DB stack split snapshot', () => {
    const app = new cdk.App();
    const webStack = new WebStack(app, 'WebSnapshotStack', { stage: 'dev' });
    const apiStack = new ApiStack(app, 'ApiSnapshotStack', { stage: 'dev' });
    const dbStack = new DbStack(app, 'DbSnapshotStack', { stage: 'dev' });

    expect(Template.fromStack(webStack).toJSON()).toMatchSnapshot('web-dev');
    expect(Template.fromStack(apiStack).toJSON()).toMatchSnapshot('api-dev');
    expect(Template.fromStack(dbStack).toJSON()).toMatchSnapshot('db-dev');
  });

  test('DbStack environment behavior', () => {
    const app = new cdk.App();
    const featureStack = new DbStack(app, 'DbFeatureStack', { stage: 'feature' });
    const devStack = new DbStack(app, 'DbDevStack', { stage: 'dev' });

    const featureTemplate = Template.fromStack(featureStack);
    const devTemplate = Template.fromStack(devStack);

    featureTemplate.hasResourceProperties('AWS::DynamoDB::Table', {
      TableName: 'cdk-sample-feature-app-table',
      BillingMode: 'PAY_PER_REQUEST',
    });

    featureTemplate.hasResourceProperties('AWS::DynamoDB::Table', {
      KeySchema: [
        {
          AttributeName: 'pk',
          KeyType: 'HASH',
        },
      ],
      AttributeDefinitions: [
        {
          AttributeName: 'pk',
          AttributeType: 'S',
        },
      ],
    });

    devTemplate.hasResourceProperties('AWS::DynamoDB::Table', {
      TableName: 'cdk-sample-dev-app-table',
      PointInTimeRecoverySpecification: {
        PointInTimeRecoveryEnabled: true,
      },
    });

    featureTemplate.hasResourceProperties('AWS::DynamoDB::Table', {
      PointInTimeRecoverySpecification: {
        PointInTimeRecoveryEnabled: false,
      },
    });

    const featureResources = featureTemplate.findResources('AWS::DynamoDB::Table');
    const featureTable = Object.values(featureResources)[0];
    expect(featureTable.DeletionPolicy).toBe('Delete');

    const devResources = devTemplate.findResources('AWS::DynamoDB::Table');
    const devTable = Object.values(devResources)[0];
    expect(devTable.DeletionPolicy).toBe('Retain');
  });
});
