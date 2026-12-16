import { defineBackend } from "@aws-amplify/backend";
import { Duration, Stack } from "aws-cdk-lib";
import {
  AuthorizationType,
  CognitoUserPoolsAuthorizer,
  Cors,
  LambdaIntegration,
  RestApi,
} from "aws-cdk-lib/aws-apigateway";
import {
  Alarm,
  ComparisonOperator,
  Dashboard,
  GraphWidget,
  TreatMissingData,
} from "aws-cdk-lib/aws-cloudwatch";
import { auth } from "./auth/resource";
import { postConfirmation } from "./auth/post-confirmation/resource";
import { data } from "./data/resource";
import { storage } from "./storage/resource";
import { helloApi } from "./functions/hello-api/resource";

const backend = defineBackend({
  auth,
  postConfirmation,
  data,
  storage,
  helloApi,
});

// ---------- REST API (API Gateway + Lambda, Cognito protected) ----------
const apiStack = backend.createStack("rest-api-stack");
const helloFn = backend.helloApi.resources.lambda;

const restApi = new RestApi(apiStack, "RestApi", {
  restApiName: "photoRestApi",
  deployOptions: { stageName: "prod" },
  defaultCorsPreflightOptions: {
    allowOrigins: Cors.ALL_ORIGINS,
    allowMethods: Cors.ALL_METHODS,
    allowHeaders: Cors.DEFAULT_HEADERS,
  },
});

const authorizer = new CognitoUserPoolsAuthorizer(apiStack, "CognitoAuth", {
  cognitoUserPools: [backend.auth.resources.userPool],
});

restApi.root
  .addResource("hello")
  .addMethod("GET", new LambdaIntegration(helloFn), {
    authorizationType: AuthorizationType.COGNITO,
    authorizer,
  });

// ---------- CloudWatch monitoring ----------
new Alarm(apiStack, "HelloApiErrorsAlarm", {
  alarmName: "photo-share-hello-api-errors",
  metric: helloFn.metricErrors({ period: Duration.minutes(5) }),
  threshold: 1,
  evaluationPeriods: 1,
  comparisonOperator: ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
  treatMissingData: TreatMissingData.NOT_BREACHING,
});

new Dashboard(apiStack, "Dashboard", {
  dashboardName: "photo-share",
  widgets: [
    [
      new GraphWidget({
        title: "hello-api Lambda",
        left: [helloFn.metricInvocations(), helloFn.metricErrors()],
        right: [helloFn.metricDuration()],
      }),
      new GraphWidget({
        title: "REST API requests",
        left: [restApi.metricCount(), restApi.metricClientError()],
        right: [restApi.metricLatency()],
      }),
    ],
  ],
});

backend.addOutput({
  custom: {
    API: {
      [restApi.restApiName]: {
        endpoint: restApi.url,
        region: Stack.of(restApi).region,
        apiName: restApi.restApiName,
      },
    },
  },
});
