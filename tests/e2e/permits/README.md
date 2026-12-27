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

## Backend verification

Use `npm run test:permits:integration` for create, edit and reload checks against a disposable local FastAPI instance and PostgreSQL database. Authentication and survey routes use local fixtures. The script applies the compatibility patch only to its temporary copy of the legacy backend.

Production checks run separately from the editing suite. Use a secure process environment for test account inputs. Do not put them in source files, shell history or Vite variables.

| Command | What it checks |
| --- | --- |
| `npm run verify:live` | The deployed sign-in form, browser-readable CSRF token and cross-origin preflight responses in Chromium, Firefox and WebKit |
| `npm run verify:live:health` | The public checks plus a JSON health response from the permit service in each browser |
| `npm run verify:live:account` | One Chromium sign-in with `E2E_TEST_EMAIL`, `E2E_TEST_PASSWORD` and, when required, a fresh `E2E_TEST_MFA_CODE`. Checks the session cookie and authenticated profile response |
| `npm run test:e2e:permits:real` | Health, signed-in profile and a read-only permit list request for the authorized `E2E_TEST_PROJECT_ID` UUID |

The health and permit commands default to the deployed console origin. For a separate trusted service, set `VITE_FASTAPI_URL` to its HTTPS origin. The authenticated permit check sends the session bearer token to that origin. It reads the list directly without accepting the disclaimer or changing records. The script closes its temporary browser and writes no storage state, reports or traces. The regular Playwright suite rejects `E2E_MODE=real` to keep its write operations local.
