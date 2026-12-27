# RouteSurvey console deployment

The archive targets `https://route-survey.survys.com` and its existing authentication API. It contains the static console in `public/`, a reference Apache virtual host and the build manifest. It contains no permit backend, credentials, database or TLS keys.

## Before activation

1. Verify the supplied archive checksum with `shasum -a 256 -c <archive>.sha256` in the archive directory. Read `release.json` and check the expected commit. A revision ending in `-modified` identifies a local development build.
2. Confirm the approved permit service enforces signed-in user and project permissions on every permit operation. The legacy test server is only a local fixture. Its health response does not exercise the database. Never expose the test service through this gateway.
3. Keep a copy of the active site configuration and document root. Extract into a fresh staging directory outside the active document root. Publish only the contents of `public/`. Keep `release.json` beside the archive.
4. Compare the supplied Apache file with the active virtual host. Retain site-specific TLS, headers, logging and other service routes. Enable `rewrite`, `headers`, `proxy` and `proxy_http`. Set `Define RS_PERMIT_UPSTREAM` before including the site, using the approved origin without a trailing slash. Use loopback HTTP or HTTPS with Apache TLS proxying and peer certificate verification. If the upstream is undefined, the gateway returns 503 instead of the console for API requests.
5. Check the candidate site with `apachectl configtest` before switching document roots and gracefully reloading Apache. Keep the old assets available to browsers still running the previous build.

## Acceptance and rollback

From the matching RouteSurvey checkout, use Node 22 with the project dependencies and Playwright browsers installed. Place the matching manifest at `releases/release.json`. Run `npm run verify:live:release` to check the served entry module, sign-in page, session preflights, CSRF and permit health. Run `npm run test:e2e:permits:real` with the designated account and project supplied by the deployment environment. This checks profile access and a read-only project list. A successful empty list cannot establish that existing records are accessible.

If a check fails, keep the release on hold. If the new deployment has already replaced a working site, restore the previous site configuration and document root together, validate the configuration and reload gracefully. Verify the previous release with its own manifest.
