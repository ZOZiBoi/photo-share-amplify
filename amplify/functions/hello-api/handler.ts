import type { APIGatewayProxyHandler } from "aws-lambda";

// REST endpoint behind a Cognito user pools authorizer.
export const handler: APIGatewayProxyHandler = async (event) => {
  const claims = event.requestContext.authorizer?.claims ?? {};
  console.log("hello-api called by", claims.email);
  return {
    statusCode: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "*",
    },
    body: JSON.stringify({
      message: `Hello ${claims.email ?? "user"} from API Gateway + Lambda`,
      groups: claims["cognito:groups"] ?? "",
      time: new Date().toISOString(),
    }),
  };
};
