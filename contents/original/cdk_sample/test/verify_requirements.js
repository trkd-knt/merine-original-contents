const cdk = require('aws-cdk-lib');
const { Template } = require('aws-cdk-lib/assertions');
const { ApiStack, DbStack, WebStack } = require('../lib/stacks');

function createDbTemplate(stage) {
  const app = new cdk.App();
  const stack = new DbStack(app, `DbStack-${stage}`, { stage });
  return Template.fromStack(stack);
}

function createWebTemplate(stage) {
  const app = new cdk.App();
  const stack = new WebStack(app, `WebStack-${stage}`, { stage });
  return Template.fromStack(stack);
}

function createApiTemplate(stage) {
  const app = new cdk.App();
  const stack = new ApiStack(app, `ApiStack-${stage}`, { stage });
  return Template.fromStack(stack);
}

function getSingleTableResource(template) {
  const resources = template.findResources('AWS::DynamoDB::Table');
  const values = Object.values(resources);
  if (values.length !== 1) {
    throw new Error(`Expected 1 DynamoDB table, but found ${values.length}`);
  }
  return values[0];
}

function checkFeatureRemovalPolicyDestroy() {
  const featureTemplate = createDbTemplate('feature');
  const table = getSingleTableResource(featureTemplate);
  return table.DeletionPolicy === 'Delete';
}

function checkFeaturePitrFalse() {
  const featureTemplate = createDbTemplate('feature');
  const table = getSingleTableResource(featureTemplate);
  const pitr = table.Properties && table.Properties.PointInTimeRecoverySpecification;
  return !(pitr && pitr.PointInTimeRecoveryEnabled === true);
}

function checkNonFeatureRetainAndPitrTrue() {
  const stages = ['dev', 'stg', 'prod'];

  return stages.every((stage) => {
    const template = createDbTemplate(stage);
    const table = getSingleTableResource(template);
    const pitr = table.Properties && table.Properties.PointInTimeRecoverySpecification;
    const pitrEnabled = !!(pitr && pitr.PointInTimeRecoveryEnabled === true);
    const retain = table.DeletionPolicy === 'Retain';
    return pitrEnabled && retain;
  });
}

function checkThreeTierSeparated() {
  const webTemplate = createWebTemplate('dev');
  const apiTemplate = createApiTemplate('dev');
  const dbTemplate = createDbTemplate('dev');

  const webBuckets = Object.keys(webTemplate.findResources('AWS::S3::Bucket')).length;
  const webTables = Object.keys(webTemplate.findResources('AWS::DynamoDB::Table')).length;
  const webApis = Object.keys(webTemplate.findResources('AWS::ApiGatewayV2::Api')).length;

  const apiBuckets = Object.keys(apiTemplate.findResources('AWS::S3::Bucket')).length;
  const apiTables = Object.keys(apiTemplate.findResources('AWS::DynamoDB::Table')).length;
  const apiApis = Object.keys(apiTemplate.findResources('AWS::ApiGatewayV2::Api')).length;

  const dbBuckets = Object.keys(dbTemplate.findResources('AWS::S3::Bucket')).length;
  const dbTables = Object.keys(dbTemplate.findResources('AWS::DynamoDB::Table')).length;
  const dbApis = Object.keys(dbTemplate.findResources('AWS::ApiGatewayV2::Api')).length;

  return (
    webBuckets >= 1 &&
    webTables === 0 &&
    webApis === 0 &&
    apiApis >= 1 &&
    apiBuckets === 0 &&
    apiTables === 0 &&
    dbTables >= 1 &&
    dbBuckets === 0 &&
    dbApis === 0
  );
}

const checks = [
  {
    label: 'README-1 feature環境DbStackのRemovalPolicyをDESTROYにする',
    run: checkFeatureRemovalPolicyDestroy,
  },
  {
    label: 'README-2 feature環境DbStackのPointInTimeRecoveryをfalseにする',
    run: checkFeaturePitrFalse,
  },
  {
    label: 'README-3 dev/stg/prodでRETAINかつPointInTimeRecovery=trueを維持',
    run: checkNonFeatureRetainAndPitrTrue,
  },
  {
    label: 'README-4 WebStack/ApiStack/DbStackの分離を維持',
    run: checkThreeTierSeparated,
  },
];

let hasFailure = false;
console.log(`1..${checks.length}`);

checks.forEach((check, index) => {
  const num = index + 1;
  try {
    const passed = !!check.run();
    if (passed) {
      console.log(`ok ${num} ${check.label}`);
    } else {
      hasFailure = true;
      console.log(`not ok ${num} ${check.label}`);
      console.log(`# Failed: ${check.label}`);
    }
  } catch (error) {
    hasFailure = true;
    console.log(`not ok ${num} ${check.label}`);
    console.log(`# Error: ${error.message}`);
  }
});

process.exit(hasFailure ? 1 : 0);
