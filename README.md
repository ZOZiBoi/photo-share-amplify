# Photo Share: Serverless App on AWS Amplify

Signed-in users (Google or email, via Amazon Cognito) upload photos to S3. Photo metadata is
stored through an AppSync GraphQL API. A Cognito-protected REST API (API Gateway + Lambda) is
also called from the UI. CloudWatch watches the Lambda/API with a dashboard and an alarm.

| Requirement                        | Where                                                                                       |
| ---------------------------------- | ------------------------------------------------------------------------------------------- |
| Google sign-in (Cognito)           | `amplify/auth/resource.ts`                                                                  |
| Groups + Post Confirmation trigger | `amplify/auth/resource.ts` (`Admins`, `Users`), `amplify/auth/post-confirmation/handler.ts` |
| GraphQL API (AppSync)              | `amplify/data/resource.ts` (user-pool auth)                                                 |
| REST API (API Gateway + Lambda)    | `amplify/backend.ts`, `amplify/functions/hello-api/handler.ts` (Cognito authorizer)         |
| S3 storage                         | `amplify/storage/resource.ts`, upload/view in `src/App.tsx`                                 |
| CI/CD                              | Amplify Hosting connected to GitHub `main`, `amplify.yml`                                   |
| Pipeline checks                    | `.github/workflows/ci.yml`                                                                  |
| Monitoring                         | `amplify/backend.ts` (dashboard `photo-share`, alarm `photo-share-hello-api-errors`)        |

See [docs/architecture.md](docs/architecture.md) and [docs/security-findings.md](docs/security-findings.md).

## Deploy

1. **Push this folder to a public GitHub repo** (public so CodeQL code scanning is free).
2. **Amplify console** (selected Region) → _Create new app_ → GitHub → pick the repo and the `main` branch → deploy.
   The first build fails until step 4 is done. That's expected.
3. **Google OAuth client**: Google Cloud Console → APIs & Services → Credentials → _OAuth client ID_ (Web).
   You fill in the redirect URI after the first successful deploy (step 6).
4. **Amplify console → your app → Hosting → Secrets**: add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
   **Environment variables**: add `APP_URL` = `https://main.<app-id>.amplifyapp.com/` (trailing slash).
   Then redeploy.
5. After deploy, open **Cognito → User pools → your pool → Domain** and copy the Cognito domain.
6. In Google Cloud, set the authorized redirect URI to `https://<cognito-domain>/oauth2/idpresponse`
   and the authorized JavaScript origin to `https://<cognito-domain>`.
7. Open the live URL and sign in with Google. You land in the `Users` group automatically.
   To make yourself an admin, add your user to `Admins` in the Cognito console.

## Monitoring demo

- CloudWatch → Dashboards → `photo-share`: click "Call /hello" a few times to see invocations.
- CloudWatch → Log groups → `/aws/lambda/...hello-api...` and `...post-confirmation...` show the log lines.
- CloudWatch → Alarms → `photo-share-hello-api-errors`.

## Local dev

```bash
npm ci
npx ampx generate outputs --branch main --app-id <app-id>   # Node 22 (Node 25 breaks ampx)
npm run dev
```
