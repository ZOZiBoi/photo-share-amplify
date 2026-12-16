# Architecture

```mermaid
flowchart LR
  U[User browser] -->|HTTPS| H[Amplify Hosting<br/>CloudFront + S3]
  U -->|Sign in| C[Amazon Cognito<br/>User Pool]
  C <-->|OAuth| G[Google]
  C -->|Post Confirmation| PC[Lambda: post-confirmation]
  PC -->|AdminAddUserToGroup 'Users'| C
  U -->|Identity Pool creds| S3[(Amazon S3<br/>photos/*)]
  U -->|GraphQL + JWT| AS[AWS AppSync]
  AS --> DDB[(DynamoDB<br/>Photo table)]
  U -->|REST GET /hello + JWT| APIGW[API Gateway<br/>Cognito authorizer]
  APIGW --> L[Lambda: hello-api]
  PC -. logs/metrics .-> CW[CloudWatch<br/>Logs, Dashboard, Alarm]
  L -. logs/metrics .-> CW
  APIGW -. metrics .-> CW
  GH[GitHub repo] -->|push main| AB[Amplify build<br/>ampx pipeline-deploy → CloudFormation]
  AB --> H
  GH -->|push/PR| GA[GitHub Actions<br/>ESLint, Prettier, Gitleaks, CodeQL, npm audit/Snyk]
```

**Request flow:** the user signs in through Cognito (with Google as the federated IdP). On first sign-in, the
Post Confirmation Lambda adds the user to the `Users` group. With the user pool JWT, the app
calls AppSync (photo metadata in DynamoDB) and the API Gateway REST endpoint (Lambda). The Cognito Identity
Pool vends temporary credentials for direct S3 upload/download. Lambda and API Gateway emit logs and metrics to
CloudWatch, which feed the `photo-share` dashboard and the error alarm.
