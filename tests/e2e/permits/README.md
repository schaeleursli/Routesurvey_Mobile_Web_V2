# Permit browser tests

Run `npm run test:e2e:permits` from the RouteSurvey root. Playwright builds the app in E2E mode and starts a local preview on port 5174. Install the matching Chromium, Firefox and WebKit binaries with `npx playwright install chromium firefox webkit` if necessary.

## Local data

Each test gets its own browser context and an in-memory copy of the records in [permits.fixtures.json](fixtures/permits.fixtures.json). The [fixture server](fixtures/server.ts) handles requests to the permit and engineering endpoints. The other application requests use [the shared browser fixture](../browser.ts). Requests to third-party mapping services are intercepted locally.

The tests use the project dashboard at `/projects/:projectId/permits` and the workspace at `/projects/:projectId/permits/us/:caseId`. Reloading the page preserves saved records for that test. A new test starts with fresh data.

The ready, blocked and draft states, readiness scores, calculations and authority decisions are synthetic. These tests check the browser's response to the API. They do not validate an engineering calculation, issue a permit or generate a permit bundle. A draft can become ready after its evidence is completed. Adding evidence to a case with an unresolved blocking conflict must leave export disabled.

## Focused checks

```sh
npx playwright test tests/e2e/permits/permits.dashboard.spec.ts --project chromium
npx playwright test tests/e2e/permits/engineering-integration.spec.ts
npm run test:e2e:permits:soak
```

The dedicated soak command runs 100 iterations in Chromium. For a shorter local diagnostic across all three browsers, use the following command.

```sh
E2E_SOAK_ITERS=3 E2E_SOAK_DELAY=0 npx playwright test tests/e2e/permits/permits.soak.spec.ts
```

The stress test opens alternating cases, selects a section and requirements tab, toggles evidence, waits for the save response and returns to the dashboard. The normal delay between actions is 500 ms. Each browser writes a summary to `test-results/soak-<browser>.json`. Open the standard browser report with `npx playwright show-report`.

## Real backend

Use a disposable test project with seeded cases. These workflows create and modify records, including title and attachment edits. Configure the API endpoints for that environment and supply credentials through the environment. Keep credentials and saved sessions out of version control.

| Variable | Use |
| --- | --- |
| `E2E_MODE` | Defaults to local fixtures. The real backend command selects `real`. |
| `E2E_TEST_EMAIL` and `E2E_TEST_PASSWORD` | Sign in through the login form in real mode |
| `E2E_TEST_PROJECT_ID` | Project containing the seeded cases |
| `E2E_BLOCKED_CASE_ID` and `E2E_READY_CASE_ID` | Cases available in that project |
| `VITE_API_URL` and `VITE_FASTAPI_URL` | Application and permit API bases for the test deployment |

Run `npm run test:e2e:permits:real` only against that test environment. Assertions that rely on specific fixture values require matching seed data. The workspace also needs same-origin access to `/api/v1`. No real backend credentials are required for the default suite.
