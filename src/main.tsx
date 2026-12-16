import React from "react";
import ReactDOM from "react-dom/client";
import { Amplify } from "aws-amplify";
import { Authenticator } from "@aws-amplify/ui-react";
import "@aws-amplify/ui-react/styles.css";
import outputs from "../amplify_outputs.json";
import App from "./App";

Amplify.configure(outputs);
const config = Amplify.getConfig();
Amplify.configure({
  ...config,
  API: { ...config.API, REST: outputs.custom.API },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Authenticator socialProviders={["google"]}>
      <App />
    </Authenticator>
  </React.StrictMode>,
);
