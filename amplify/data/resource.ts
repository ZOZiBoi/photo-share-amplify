import { a, defineData, type ClientSchema } from "@aws-amplify/backend";

// AppSync GraphQL API. All operations require a Cognito user pool token.
const schema = a.schema({
  Photo: a
    .model({
      path: a.string().required(),
      caption: a.string(),
    })
    .authorization((allow) => [
      allow.authenticated().to(["read"]),
      allow.owner(),
      allow.group("Admins"),
    ]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: { defaultAuthorizationMode: "userPool" },
});
