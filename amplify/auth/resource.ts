import { defineAuth, secret } from "@aws-amplify/backend";
import { postConfirmation } from "./post-confirmation/resource";

// APP_URL is set as an environment variable in the Amplify console,
// e.g. https://main.d1234abcd.amplifyapp.com/
const urls = ["http://localhost:5173/"];
if (process.env.APP_URL) urls.push(process.env.APP_URL);

export const auth = defineAuth({
  loginWith: {
    email: true,
    externalProviders: {
      google: {
        clientId: secret("GOOGLE_CLIENT_ID"),
        clientSecret: secret("GOOGLE_CLIENT_SECRET"),
        scopes: ["openid", "email", "profile"],
        attributeMapping: { email: "email" },
      },
      callbackUrls: urls,
      logoutUrls: urls,
    },
  },
  groups: ["Admins", "Users"],
  triggers: { postConfirmation },
  access: (allow) => [allow.resource(postConfirmation).to(["addUserToGroup"])],
});
