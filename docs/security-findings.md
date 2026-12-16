# CI Findings

| Check           | Tool                                     | Result                                                                                                                   |
| --------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Linting         | ESLint                                   | Clean                                                                                                                    |
| Formatting      | Prettier                                 | Clean                                                                                                                    |
| Secret scanning | Gitleaks                                 | Clean. Google client ID/secret are stored as Amplify secrets (SSM), and `amplify_outputs.json` / `.env*` are git-ignored |
| Static analysis | CodeQL                                   | See the Security tab                                                                                                     |
| Dependency scan | `npm audit` (+ Snyk if `SNYK_TOKEN` set) | Production dependencies: **0 vulnerabilities**                                                                           |

**Dev-dependency findings (documented, not fixed):** `npm audit` on the full tree reports high/critical advisories in
`handlebars`, `lodash`, `immutable`, `zod`, `@graphql-tools/utils`, `glob`, `minimatch` and `semver`. All of them are transitive
dependencies of the Amplify backend CLI/CDK tooling (`@aws-amplify/backend`, `@aws-amplify/backend-cli`). They only run
at build time on the developer machine or the Amplify build container, and never ship to the browser or Lambda bundles.
They can't be fixed without upstream Amplify releases, so CI audits production dependencies only
(`npm audit --omit=dev --audit-level=high`).
