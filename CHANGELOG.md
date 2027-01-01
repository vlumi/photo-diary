# Changelog

## [Unreleased]

## [1.1.7] - 2027-01-01

### Dependencies

- `geo-coord` 1.1, whose parser and conversions no longer pass `NaN` or out-of-range values through, so a photo with malformed GPS EXIF is stored without coordinates instead of with a broken one.
- In-range refresh of the server, app, converter and tooling dependencies (lockfile only), taking `minimatch` 11.0.33 and `glob` 14.0.9 past most of their open security alerts.

## [1.1.6] - 2026-12-07

### Dependencies

- Dropped unused packages from the app: `jose`, `react-is` and `@react-leaflet/core` from its dependencies, and `@tanstack/react-query-devtools` (taking `solid-js` and `seroval` and their security alerts with it), `@testing-library/react`, `@testing-library/jest-dom` and `@testing-library/dom` from its dev tools.
- Security bump, lockfile only: `cross-spawn` 7.1.2 under the dev tooling, for command injection on Windows.
- In-range refresh of the server, app, converter and tooling dependencies (lockfile only), taking `glob` 14.0.8 and `minimatch` 11.0.10 past their security alerts everywhere but under `c8`'s `test-exclude` (dev only).
- `@fastify/static` 11, which no longer serves dotfiles from the static root (the built app has none).
- `@inquirer/prompts` 9 under the operator scripts, raising the declared Node floor from 22 to 22.22.2.
- `chokidar` 6 for the converter's inbox watcher.
- `jsdom` 31 under the app's tests (dev only).
- `i18next` 27 and `react-i18next` 18, keeping deliberately blank labels blank under the new empty-string default.
- `framer-motion` 15 for the photo carousel.
- `react-chartjs-2` 6 for the stats charts, now ESM only.

## [1.1.5] - 2026-10-29

### Dependencies

- Security bumps, lockfile only: `fast-uri` 3.1.9 and 4.2.3 under Fastify's schema validation and serializer, and `undici` 8.12.3 and `qs` 6.17.0 under the app's and server's test tooling (dev only).

## [1.1.4] - 2026-10-28

### Dependencies

- Security bump: `fastify` 5.12.7, whose header-name normalization now reaches `propertyNames` constraints in request-header schemas (the server declares none).

## [1.1.3] - 2026-10-13

### Dependencies

- Security bumps: `sharp` 0.35.5 for a CVE in its bundled librsvg, `fastify` 5.12.5 for a crash on HTTP/2 trailer responses, and `source-map-js` 1.2.2 (lockfile only, build tooling) for an event-loop denial of service.
- In-range refresh of the server, app and tooling dependencies (lockfile only), with an override letting `openapi-typescript` take TypeScript 6.
- `vitest` and `@vitest/coverage-v8` 5 for the server and app test suites (dev only).
- `jsdom` 30 under the app's tests (dev only).
- `framer-motion` 14 for the photo carousel.
- `@types/better-sqlite3` 9 (dev only).
- `dotenv` 18, which no longer prints its injected-env line at startup.

## [1.1.2] - 2026-09-30

### Dependencies

- Security bumps, lockfile only: `fast-uri` 3.1.8 and 4.2.1 under Fastify's schema validation and serializer, and `brace-expansion` 1.1.21, 2.1.7 and 5.0.12 under eslint and the OpenAPI type generator (dev tools only).

## [1.1.1] - 2026-09-23

### Server

- The OpenAPI document declares 3.1, which its content already was, names every operation, and writes nullable values the 3.1 way, so that client generators accept it: Apple's Swift generator rejected it outright before, and dropped nullability once the version was fixed; ISO, rendition sizes, image dimensions and gallery order are declared as the integers they are.

## [1.1.0] - 2026-09-20

This release cleans up the API, with changes that are not backward compatible; the site's own front end and the iOS companion are updated in step, and nothing else is known to call it. It also closes two disclosures found along the way: an admin route that returned a user's password hash and token-signing secret, and photo responses that carried raw EXIF, original filenames and equipment serial numbers to every viewer. Upgrading needs no migration and no configuration change.

### Frontend

- Typing `1/0` as an exposure time in the admin photo drawer is refused instead of being stored as a one-second exposure.
- The admin photo drawer, 1,861 lines in one file, is split into its styles, its form logic (now unit-tested), and its overview and read-only sections as components of their own, with a browser test of opening, editing and saving.
- The statistics library's single 1,500-line function is split into a shared context and one module per topic, with identical output.
- The admin pages and the service layer take the API's shapes from the schema the server generates instead of hand-written copies and casts, so a server change that affects them now fails the type check.
- The English interface uses US spelling throughout: the theme picker has a "Colored" group, and the statistics and admin pages speak of the photo "catalog".

### Server

- **Security:** `GET /api/v1/users/{userId}` (admin only) returned the user's raw database row, password hash and token-signing secret included; it now answers `id`, `name` and `isAdmin` like the user list, and a test reads every GET route as an admin and refuses any field that looks like a credential.
- **Breaking:** `PUT /api/v1/users/self/password` answers 204 with its fresh cookies, like every other update, instead of 200 with an empty object.
- **Breaking:** text that isn't there is absent from photo and gallery responses instead of being sent as `""` (a missing title, description, author, place, lens name, gallery icon or theme), the way a missing number already was.
- **Breaking:** `GET /api/v1/galleries/{galleryId}` returns the gallery alone; it used to embed every photo of the gallery (4 MB for a few thousand photos), duplicating the photo routes, which is where the gallery edit form's icon picker now gets them, and only once the form is open.
- **Breaking:** the grant lists (`GET /api/v1/user-gallery`, `GET /api/v1/group-gallery`) answer in the shape the upsert routes accept: `userId` / `groupId`, `galleryId`, `isEditor`, `hideMap` (true, false, or null to inherit) and `canSeePrivate`, as booleans, in place of the raw `user_id`, `is_editor = 0 | 1` database columns.
- **Breaking:** the routes under a gallery answer 404 when the requester can't see it, instead of a success with an empty list, map or placeholder; "no access" and "no such gallery" still look the same, so ids can't be enumerated, but a client can now tell losing access from an empty gallery.
- Photos sent to viewers no longer carry the raw intake EXIF, the camera's original filename or the body and lens serial numbers, which now go only to someone who can edit the photo; and where a gallery hides its map from the requester, the geocoder's address parts are removed along with the coordinates.
- The 2,176-line SQLite driver is split into one module per entity around a shared connection module, every function moved verbatim.
- The models and the admin photo filter use the driver's `Photo` and `Gallery` types instead of `any` and casts, so a route handler's return value is now checked against its response schema by the compiler.
- Request logging is switched off through Fastify's `LogController` instead of the `disableRequestLogging` server option, which Fastify 6 removes; the custom per-response log line is unchanged.
- Every operation in the OpenAPI document states the success status it really sends: 29 create, update and delete routes showed the generator's placeholder 200 while answering 201 or 204, and the regeocode route documents its own 400.
- The API's additive-change rule is enforced: the release pins the spec as `server/openapi.released.json`, and a test fails when a later change removes a route, removes or retypes a response field, weakens a `required` promise, changes a success status, or makes a request stricter.
- Gallery responses are described the same way, as a shared `Gallery` shape that promises `id` and `hideMap` as before and lists the rest as optional, with `type`, `theme` and the view names as plain strings so that new values don't break an older client.
- Photo responses are described in the OpenAPI document as one shared `Photo` shape instead of an open object, with nothing changed on the wire: every level stays open to fields a client doesn't know, only `id`, `index`, the capture date and the dimensions are promised, and a photo without a capture date still sends its date parts as `null`.
- `GET /api/v1/meta` describes its known keys and their value shapes in the OpenAPI document while staying open to keys a client doesn't know; structured rows (`betaFeatures`, `renditions`, `knownHosts`) of the wrong shape are now dropped on read like unparseable ones, and the document states the API's additive-change rule for clients that don't ship with the server.

## [1.0.9] - 2026-09-20

### Server

- The OpenAPI document describes auth as it works: the `pd_access` and `pd_refresh` cookies instead of a bearer header the server stopped reading before 1.0, guest-readable routes marked as such, 401 and 403 on every route that can answer them (as a shared `ErrorResponse`), the `Set-Cookie` headers on login, refresh, SSO and password change, logout as the bodiless 204 it is, and a test that fails when the committed `server/openapi.json` drifts from the routes.

### Dependencies

- `geo-coord` 0.2 → 1.0.0, its first stable release; the `GeoCoord` class the converter and the site use is unchanged, the rest is new API.

## [1.0.8] - 2026-09-10

### Frontend

- The site has a favicon and home-screen icon: the companion app's lens-and-sunrise mark, as an SVG for the tab with a PNG fallback for Safari, plus the manifest and Apple touch icons.

### Server

- Test-only: the API suite keeps one listening server per test file instead of letting supertest start and close the shared Fastify server around every request; that close racing the next request's listen was the source of the long-standing intermittent flakes — ECONNRESET, "Parse Error: Expected HTTP/", empty-body 400s on valid requests, and a whole file's remaining tests timing out once the server wedged — so the retry that papered over them is gone too.

### Dependencies

- Security bump `js-yaml` 4.3.1 → 4.3.2 (with `@redocly/openapi-core`), plus `sharp` 0.35.4 and `vitest` 4.1.11 from dependabot; the vitest bump needed its lockfile re-hoisted so the shared `jest-dom` could find it.
- Safe in-range refresh across the tree: fastify 5.12.3, jose 6.2.12, react 19.3, @tanstack/react-query 5.102, i18next 26.4, react-router-dom 7.18.3, zustand 5.0.15, vite 8.2.2, @vitejs/plugin-react 6.1, @playwright/test 1.63, tsx 4.23.13, eslint 10.10 (server + converter), typescript-eslint 8.70, @types/node 26.5, typebox 1.3.30, and smaller bumps across @fastify/helmet, @inquirer/prompts and the type packages.

## [1.0.7] - 2026-09-08

### Frontend

- "Pair a device" in the user menu shows a one-use pairing code for the companion app as a QR, an "Open in app" link, and a copyable string — pointing at the instance's main host, or at the host the page reached (port and scheme included) when none is configured — with a two-minute countdown after which the code is replaced by a "New code" prompt; requesting a new code invalidates the one it replaces.

### Server

- New `POST /api/v1/tokens/pairing` mints a one-shot SSO ticket bound to the instance's main host (`isMain` in known hosts, else the request's host) for the companion app to consume via the existing `GET /api/v1/tokens/sso`; consumed ticket ids are now retained for the longest ticket TTL so a longer-lived pairing ticket can't be replayed after the cross-host window.
- Auth cookies carry `Secure` only when the request actually arrived over HTTPS; Safari (including the iOS Simulator) drops `Secure` cookies on plain-http origins, which left a dev login "signed in" with every request arriving as guest.

## [1.0.6] - 2026-09-06

### Frontend

- Fix the city category's evolution-chart tooltip rendering the raw `["country","state","city"]` JSON tuple as each row's label. Same disambiguation the stats table uses (`format.buildCityLabels`) — Fukuoka vs Kasuya, Fukuoka.
- The grayscale theme's monochrome effect is now a saturation-blend overlay instead of a root `filter`, and the theme picker is a native `<dialog>` in the top layer above it — so the picker's swatches show each theme's real colors in every browser instead of coming out gray.
- Landmarks: the top bar is a `<header>`, routed content sits in `<main>`, and the footer is a `<footer>`.
- Table headers carry `scope="col"`, the stats table's header row lives in `<thead>`, month-tile weekday headers are `<th>`, and the global-stats rank column is a data cell rather than a header.
- Load-error notices are announced as alerts, the language switcher is a named radio group with a legend (arrow keys now switch language), the evolution chart's month/year toggle exposes its pressed state, and country flags have a localized accessible name.
- The compact "over time" previews on stats category cards are fixed to month granularity; the month/year toggle now only affects the expanded modal instead of re-aggregating every card on the page.

## [1.0.5] - 2026-09-03

### Frontend

- Stats category cards now show a compact "over time" chart below the pie/bar charts, previously only visible in the expanded modal. Feature was there but easy to miss — needed the modal to know it existed. Compact preview is a 130px stacked-area strip with no title / no granularity toggle; the modal keeps the 280px full chart with the month↔year toggle and the multi-series tooltip.
- Add `state` and `city` to the trendable category list on both server (`EVOLUTION_BUCKETERS`) and client (`CATEGORY_KEY_TO_SERVER`). City has high cardinality but the chart's legend is off and the tooltip already caps to the top 10 per period, so the visual holds up; the payload's still small (per-bucket per-year-month integer counts).

### Server

- Fastify 5.11.3 → 5.12.1 (#737). Security release (GHSA-w2qp-rph6-63g4 + GHSA-3m5p-2c4r-xxw2), plus a `trustProxy` typing tightening. `trustProxy: 1` (trust one hop) → `trustProxy: "loopback"` (trust `X-Forwarded-*` only from 127.0.0.1 / ::1). Same intended semantic — the local nginx — expressed more precisely. Slightly more secure too: a spoofed `X-Forwarded-*` from a remote origin is now ignored regardless of hop count.

### Converter

- Replace the unmaintained `exifr` dep (last release 2020) with `sharp().metadata().exif` + `exif-reader`. `exifr@7.1.3` was calling `FileHandle.stat` with a string where Node 26.8+ now requires an options object, breaking every EXIF read on modern Node. `sharp` was already a converter dep for the resize + dimensions pipeline, so the swap adds no new production dep — just a small `exif-reader` layer that turns sharp's raw EXIF buffer into pre-typed JS values (Date, number, string), grouped by IFD. Legacy field-name aliases (`ISOSpeedRatings`→`ISO`, `BodySerialNumber`→`SerialNumber`, `FocalLengthIn35mmFilm`→`FocalLengthIn35mmFormat`) map the exif-reader output to the shape the downstream normalizer was built for; wall-clock timestamp parsing switches to `getUTC*` since exif-reader builds EXIF timestamps via `Date.UTC`. Fixes #739; CI Node pin from #738 is dropped back to floating "26".
- Fix an incidental long-standing bug in `bin/dump-exif.ts`: the script was calling `readExif(basename, dirname)` where the API is `(sourcePath, id)` — worked before by exifr's cwd-relative fallback path, would have broken silently on sharp. Now passes the full path.

### Dependencies

- Security bump `fast-uri` (#736) — transitive via Fastify's URL parsing stack. GHSA-7p8r-x3mc-p8w7.

## [1.0.4] - 2026-08-22

### Frontend

- Stats Camera+Lens rows and chart labels render "Unknown" for a missing half instead of "FUJIFILM X100F + " (trailing space with an empty half). The server encodes a missing camera / lens in the compound key as JSON `null`; the client formatter now maps `null` to the localized unknown label the same way the single-column categories do.
- Stats charts show every value individually (no "Other (N+)" aggregated wedge) but compress the color gradient onto whichever is tighter — the top 20 slices, or the top slices needed to cover 95% cumulative share. Everything past that shares the gradient's endpoint color. Before, uncapped categories (focal length / aperture / exposure time / ISO / EV / 35mm-equiv focal length) spread the gradient across every slice and dominant slices ended up in near-identical colors; capped categories (state / city / camera / lens / camera+lens / camera-make) hid the tail behind an aggregated bucket, obscuring it entirely. Uniform now: chart carries every value, colors give real contrast to the dominant slices (e.g. Aperture where the top 3 alone sum to ~90%), table below stays the full list.

## [1.0.3] - 2026-08-11

### Server

- Drop the `image-size` dep; read dimensions via `sharp().metadata()` instead. `image-size` had two open CVE advisories (GHSA-w3rx-r6r6-pgpr for the ICNS parser, GHSA-5p2g-fcmc-qvqq for the JXL / HEIF parsers — both infinite-loop DoS) with no upstream patch available. `sharp` was already a converter dep for the resize pipeline, and its `.metadata()` returns the same `{ width, height, orientation }` shape used at intake, so the swap is a direct API replacement. Closes #722.
- Test-only: fix the cascading hook-timeout flake (#674) by guarding the token model's reload timer against generation drift. `_resetTokenStateForTests` only canceled the tracked timer; a timer that had already fired left its `init()` callback in-flight, which then scheduled an orphan follow-up timer that would fire mid-next-file's tests and poison the in-memory secrets cache. Every `_resetTokenStateForTests` now bumps a generation counter; `init()` captures it at entry and refuses to install a follow-up timer if the generation has drifted. Validated with 35 consecutive clean runs. Closes #723.

### Dependencies

- Security bump `fast-uri` 3.1.4 → 3.1.5 / 4.1.1 → 4.1.2 (GHSA-7p8r-x3mc-p8w7, transitive via Fastify's URL parsing stack). Closes #718.
- Safe in-range refresh across the tree over multiple rounds: fastify 5.11.3, jose 6.2.8, framer-motion 12.43, better-sqlite3 13.0.3, tsx 4.23.12, @fastify/static 10.1.3, @fastify/compress 9.2, @testing-library/jest-dom 7.0.1, eslint 10.8.1 (server + converter), typebox 1.3.12, @types/node 26.2, and smaller bumps across @tanstack, @types/react, @playwright/test, globals, @vitejs/plugin-react. Closes #719, and the follow-up sweep bundled with this release.
- Security bump `js-yaml` 4.3.0 → 4.3.1 + `@redocly/openapi-core` (dependabot combined PR; quadratic-complexity fix on `!!omap` duplicate-key detection). Closes #721.

## [1.0.2] - 2026-07-30

### Server

- Stats `daysInYear` and `daysInYearMonth` clip the first and last buckets to the [first-photo, last-photo] date range, restoring the pre-server-move behavior. The first year's May counted 31 days when the earliest photo was on the 5th; the last year's current month counted 31 even mid-month. Both surfaces are now "days the project was actually active" in the boundary buckets, so `photos/day` averages for boundary years and months read as intended instead of being diluted by empty pre-first / post-last days. Interior years and months keep the full calendar length (leap-aware).

## [1.0.1] - 2026-07-26

Dependency refresh across all workspaces after the 1.0 tag. In-range patch/minor bumps for the Fastify family, React 19.2.8, TanStack Query 5.101.4, i18next 26.3.6, react-easy-crop 6.2.3, jose 6.2.4, sharp 0.35.3, vite 8.1.5, vitest 4.1.10, typescript-eslint 8.65, and eslint 10.8 (server + converter). Then four majors, each on its own PR:

### Dependencies

- Bump `better-sqlite3` 12 → 13 (#710). Migrates the DB driver to N-API; prebuilt binaries now ship with the package instead of being fetched via the deprecated `prebuild-install`. No SQL / statement / transaction API changes — additions only (`db.explain()` for parameterless EXPLAIN queries, `preparedStatement.toString()` for expanded SQL).
- Bump `@fastify/static` 9 → 10 (#711). The `setHeaders` callback receives a `FastifyReply` instead of a raw `Response`; the `fastifyStatic` register in `server/app.ts` doesn't use `setHeaders` so the change is transparent.
- Bump `@testing-library/jest-dom` 6 → 7 (#712). `@testing-library/dom` becomes a required (not implicit) peer, so it's now an explicit react-app devDep. Node engine already met (`>=22`).
- Bump `c8` 11 → 12 (#713). Yargs 18 internally, which tightens Node to `^20.19.0 || ^22.12.0 || >=23`; already met.

### Deferred

Two majors couldn't ship in this refresh because their downstream tooling doesn't support the new version yet: `typescript` 6 → 7 (blocked — `typescript-eslint` throws "does not support TS 7.0" at load) and `eslint` 9 → 10 in react-app (blocked — `eslint-plugin-react@^7.37`'s `eslint@^9.7` peer cap, still). Server + converter already run eslint 10.

## [1.0.0] - 2026-07-19

Released unchanged from `1.0.0-rc.6` after prod verification. See the [Version History](README.md#version-history) in the README for the milestone-level summary of what this release covers.

## [1.0.0-rc.6] - 2026-07-13

Small follow-up. One recovery-path gap in the token filter (cross-host SSO consume was missed by the rc.5 refactor), plus a stats-card polish surfaced by prod use.

### Server

- Cross-host SSO consume (`GET /api/v1/tokens/sso`) skips `pd_access` verification. It's the target-host equivalent of login/refresh/logout — the endpoint exists to establish a fresh session from a signed ticket, so requiring a valid access cookie to get there is a chicken-and-egg block. A user switching hosts via the UserMenu with a stale/expired cookie left on the target from a prior session used to land on raw `{"error":"Token expired"}` JSON on the target's URL bar instead of the redirect. Closes #703.

### Frontend

- Stats inline category card shows every row for month / weekday / hour instead of capping at 10. Those categories have a finite, well-defined value set (12 / 7 / 24 rows) — a "+ N more…" trailer read as an arbitrary cut of a distribution the reader already knows in full. Year and year-month keep the cap; their domains grow with the collection. Closes #701.

## [1.0.0-rc.5] - 2026-07-08

Follow-up to rc.4's session-hardening pass. rc.4's 90-day `pd_access` Max-Age (#695) was the right fix in isolation, but it exposed two adjacent behaviors in the token filter that stranded the SPA when the browser was holding a stale access cookie. Plus one small photo-modal render race.

### Server

- `tokenFilter` no longer runs on non-API URLs and no longer verifies `pd_access` on recovery / public endpoints. Two changes: it short-circuits for anything not under `/api/` (a page refresh mid-session with an expired cookie was returning raw JSON `{"error":"Token expired"}` in the address bar instead of loading the SPA's `index.html`), and it skips verification entirely for `POST /tokens`, `POST /tokens/refresh`, `DELETE /tokens`, and `GET /meta` — the endpoints the SPA reaches for when it needs to recover from a stale cookie or read public defaults on boot. With rc.4's 90-day `pd_access` Max-Age the browser holds stale access cookies across sessions; the previous behavior 401'd every recovery path before the controller ran, so the SPA couldn't unstick itself. Everything else still throws 401 on expiry / invalid signature so the client-side refresh flow triggers — degrading to anonymous instead would silently downgrade authed responses to guest data, making private galleries appear empty with no signal to refresh. Closes #699.

### Frontend

- Photo modal `<img>` remounts on photo change. The DOM `<img>` node was reused across navigations, so a `src` swap paired with new `width`/`height` attrs briefly rendered the previous (cached) image stretched to the new photo's aspect ratio before the new image loaded. Keying the `<Image>` on `photo.id()` forces an unmount so the frame stays empty until the fresh image is decoded. Closes #699.

## [1.0.0-rc.4] - 2026-07-08

Session-hardening rc surfaced by longer prod verification. Focus is on the "session goes stale mid-session while the UI still shows logged in" pattern and its adjacent cases (logout race, cross-tab refresh, arrow-key nav during in-flight neighbor fetch). Plus operator-tooling polish.

### Operator

- `bin/instance.ts --cycle`'s post-restart `/api/v1/meta` probe polls with a 500 ms interval up to a 15 s overall budget instead of one-shot with a 5 s timeout. The rc.3 boot-time CSP prime added enough synchronous DB work that first-boot-after-upgrade could push the first responding moment past 5 s on slower disks — false-alarming an otherwise-healthy cycle. Closes #691.

### Frontend

- `pd_access` cookie Max-Age now matches `pd_refresh` (session length). Under the old 15-minute Max-Age, if the SPA didn't fire an authed request within any 15-minute window (TanStack's 5-minute staleTime + reading-in-one-gallery flow could produce this), the browser removed the cookie from the jar. Subsequent requests carried no `pd_access`; `tokenFilter` treats a missing cookie as anonymous `:guest` (no 401 raised — anonymous access is a supported code path), so the SPA got 200s with guest-view data and no signal to refresh. Session appeared to drift silently: private galleries dropped from the list, gated endpoints 403'd. The JWT's own `exp` claim (still 15 min) is what enforces access lifetime server-side — an expired-but-present JWT returns 401, which the client's refresh flow handles cleanly. Closes #695.
- Refresh-token rotation is now an atomic check-and-swap. New `db.rotateSessionHash(id, expectedHash, newHash, at)` driver op does `UPDATE session SET hash = ?, last_used_at = ? WHERE id = ? AND refresh_token_hash = ?` — the loser in a cross-tab race gets a deterministic 0-rows-changed instead of a fuzzy bcrypt-mismatch fallout. The client-side `onResponse` handler retries the original request once on refresh failure so a cross-tab race resolves by picking up the winner's tokens from the shared cookie jar instead of spuriously firing a "session expired" modal in the losing tab. Closes #696.
- Photo-modal arrow-key navigation waits for fresh neighbors. The neighbors query's `keepPreviousData` (kept for the slide animation) meant rapid arrow presses within the ~50-100 ms refetch window read stale prev/next values — Right-then-Right could re-animate the same photo, Right-then-Left could skip. `animateToPrev` / `animateToNext` / Home / End now gate on `!isPlaceholderData`. Closes #697.
- Refresh path invalidates access-derived caches (`galleries`, `gallery-photos`) so grant / admin-flag changes surfaced by a refresh response don't leave stale cached lists behind. Retry loop broken with an `x-pd-retried-after-refresh` header so a retried 401 expires cleanly instead of recursing. Closes #694.
- Logout awaits the server-side revoke before invalidating the gallery cache. Previously fire-and-forget: the invalidate's follow-up refetch raced the DELETE and sometimes went out with the previous user's cookies, leaving the SPA showing admin's gallery list to a guest until the next reload. Closes #693.
- Finnish translations for the virtual-host switcher and `/m/instance` known-hosts editor: `isäntä` → `sivusto` (site), `isäntänimi` → `verkkotunnus`, `selite` → `kuvaus`. The literal Finnish "host" reads as party-host in a tech UI. Closes #692.

## [1.0.0-rc.3] - 2026-07-02

Second bugfix rc on rc.1's virtual-host / SSO work. Ships the SSO story end-to-end (federated login from non-main hosts) plus polish surfaced by operator prod verification.

### Operator

- CSP `img-src` now reflects `instance_cdn` changes without a pm2 restart. The CDN origin was resolved once at server boot and pinned into fastify-helmet's config; changing it via `/m/instance` didn't update the running server's CSP until pm2 was recycled, leaving photos blocked in the meantime. In-memory cache primed at boot, refreshed on every meta write; an `onRequest` hook writes the header per response. `bin/meta.ts` writes still need a pm2 restart (out-of-process from the server) — noted in the CSP module comment. Closes #688, #689.
- CSP `img-src` allows `https://cdn.jsdelivr.net` so `react-country-flag`'s flag SVGs render in Stats + MetadataPanel + filter chips. Closes #687.

### Frontend

- Cross-host SSO landing now actually logs the visitor in on the target host. The `/api/v1/tokens/sso` response was setting cookies correctly, but the SPA's boot-time `verify()` was gated on `storedUser` being defined and skipped on a first-ever visit — the SPA never noticed the freshly-set cookies. Verify now fires unconditionally on mount; anonymous 401 stays quiet (login modal only opens when there was actually a session to lose). Closes #684.
- Cross-host URL hop preserves the gallery id + year/month/day trail. Previously `translatePathForHost` stripped the gallery id from `/g/<id>/…`, and the target's off-scope redirect then dropped the date trail on top of that — a hop from `/g/somewhere/2026/07` landed on `/g/<scoped-default>` instead of `/g/<scoped-default>/2026/07`. Now the URL carries verbatim; the target's off-scope handler redirects with the trail preserved. Closes #684.
- UserMenu's Other hosts list is filtered to what the user can actually reach: main host (`isMain: true`) always shown; non-main host shown only when the user has view access to at least one gallery whose `hostname` regex matches the host. The section is hidden entirely if there's nothing to switch to. Closes #684.
- Federated login: on non-main hosts (any deploy with an `isMain: true` entry in `instance_knownHosts`), the Login button and the mid-session 401 handler both delegate to the main host instead of showing a local password form. The visitor sees a brief "Signing in via `<mainHost>`…" modal, gets redirected to the main host with `?login=1&sso_to=<currentHost>&sso_path=<path>` context, signs in there, and is bounced back with SSO cookies for the origin host. Credentials live on the main host only — non-main hosts don't accept passwords. On main / standalone deploys, the local password modal still applies. Closes #685.
- Gallery views no longer show two vertical scrollbars. Setting `overflow-x: hidden` on both `html` and `body` triggered a CSS-spec rule that turns `overflow-y: visible` into `auto` on both, giving each a scrollbar. `body` alone clips horizontal now. Closes #686.
- UserMenu dropdown gains `max-height` + `overflow-y: auto` so short viewports (dev tools open, small windows) still reach Logout. Closes #685.

## [1.0.0-rc.2] - 2026-07-02

### Operator

- Meta `PUT /api/v1/meta/:key` now upserts (RFC 7231 §4.3.4). A brand-new meta key (`instance_knownHosts` was the first case to hit this on a fresh instance) saved through `/m/instance` used to silently no-op — the SQL `UPDATE` ran against a missing row, 0 rows changed, no error, PUT returned 204 with nothing persisted. Client-side PUT-then-POST fallback existed but was gated on a 404 that never fired. The endpoint now creates the row on first save; the SPA drops its (broken) POST fallback. Closes #682.

## [1.0.0-rc.1] - 2026-07-01

Release candidate for 1.0. Cumulative 0.18 → 1.0 changes: end of the JWT-cookie transition, CSP enable pass, cross-host SSO for the UserMenu virtual-host switcher, Playwright e2e suite, docs overhaul, session-state reconcile on boot + across tabs, and a review-driven cleanup pass. Feature freeze holds through 1.0; rc.2+ ships only if prod verification surfaces regressions.

### Operator

- **Breaking:** end of the JWT-cookie transition window opened in 0.18. The server no longer accepts `Authorization: bearer` headers, no longer echoes `accessToken` / `refreshToken` in any response body, and `POST /api/v1/tokens/refresh` requires the `pd_refresh` cookie (the body field is gone). Pre-0.18 SPA bundles cached in any browser will need a one-time hard reload to pick up the cookie path. New SPAs handle the cookie flow entirely. Closes #650.
- Content-Security-Policy headers are now sent on every response. Directive set tuned to what the SPA actually needs: `default-src 'self'`, `style-src 'self' 'unsafe-inline'` (Emotion's runtime style injection), `img-src 'self' data: https:` (covers operator-set `instance_cdn` URLs + OSM tile servers without per-request header computation), `frame-ancestors 'none'`, `object-src 'none'`. Closes #648.
- New `bin/instance.ts gc` subcommand reports `/opt/photo-diary/` code dirs that no scanned instance under `/var/photo-diary/` references, with sizes and the `rm -rf` commands the operator would run. Read-only — never deletes. Closes #653.
- Cross-host SSO endpoints for the virtual-host switcher (#664, server side): `POST /api/v1/tokens/cross-host` mints a short-lived HMAC-signed token; `GET /api/v1/tokens/sso` consumes it on the target host, sets normal auth cookies, and 302s to the in-app redirect path. Signed with the existing `SECRET` (without the per-user mix-in, so it doesn't share signing keys with access JWTs); multi-instance deploys share `SECRET` across siblings to enable the feature. The mint endpoint validates the target against `instance_knownHosts` — a new JSON-shaped meta key carrying the list of `{hostname, label, isMain}` entries the SPA's switcher will render — so tokens can't be minted for arbitrary hosts.
- Creating a gallery / user / group with an id that already exists now returns 409 with an "already exists" message instead of a 500 surfacing the raw SQLite UNIQUE constraint text. Closes #672.
- `POST /api/v1/galleries/_order` now respects the virtual-host scope like its sibling admin-mutation routes (was the only cross-gallery admin mutation missing the guard). Closes #671.

### Frontend

- `/m` no longer auto-opens the gallery edit modal on host-scoped or single-gallery-editor instances. Earlier the dashboard short-circuited straight to `/m/g/<id>` (which mounts the edit modal), so every visit to Manage landed inside a modal-over-dashboard overlay. Now the dashboard renders normally; the gallery tile opens the modal on click. Closes #663.
- UserMenu now offers a virtual-host switcher (#664). Authed users see an "Other hosts" section listing the operator-curated `instance_knownHosts`; clicking a host hits the cross-host SSO mint, redirects via the target host's `/sso` endpoint, and lands on the equivalent path (best-effort: `/g/<id>/<y>/<m>` swaps the gallery for the target's default; admin routes collapse to `/m`). A new section in `/m/instance` lets admins edit the host list (hostname / label / isMain). Closes #664.
- SPA session state now reconciles against the server on boot and across tabs. Previously a stale localStorage-vs-cookie divergence (sibling-tab login, admin flag flipped in the DB, or all cookies expired while the tab was rehydrating) left the UI showing a phantom identity where admin pages 403'd with a generic notice and only manual logout+login recovered. `GET /api/v1/tokens` now returns `{id, isAdmin, editorGalleries}` and App calls it once on mount; the user store also listens for cross-tab `storage` events so Tab A follows Tab B's login. Closes #677.
- Gallery names / descriptions containing an ampersand no longer render double-escaped in the gallery-list heading — dropped a redundant hand-rolled `escapeHTML` that layered on top of JSX's own text-node escaping. Closes #671.
- Title-bar map query now includes `numericRanges` so focal-length / aperture / ISO filters actually affect the map pins (and its queryKey matches Month's for TanStack dedup). Closes #671.
- Inline category tables for year-month / year / month / weekday / hour now follow the chart's natural chronological or cyclical order instead of being force-sorted by count; the expanded modal still defaults to "By count" with the toggle. Closes #676.
- EvolutionChart stacked bands render with smooth curves matching the year-month inline chart. Closes #675.

### Developer

- Playwright e2e test suite under `e2e/` covers the regression-prone seams between SPA components, stores, and the API: login/logout cycle, session expiry → login modal, change-password (right + wrong current), non-existent gallery, and language persistence. Wired into CI as a separate workflow job. Closes #261.
- `npm run coverage --workspace=e2e` produces a v8 coverage report of the server code exercised by the e2e suite (`e2e/coverage/`). Sits alongside the existing per-workspace vitest coverage; unifying the two reports tracks under a follow-up (the timing-sensitive vitest tests get flaky under raw v8 instrumentation). Closes #656.
- Server test-suite flakiness reduced: cross-file module-state bleed (`failedLogins` rate-limiter Map, `secrets` cache + reload timer) is now cleared per fixture reset, and `retry: 1` added as tolerance. Closes the small-N transient failures; the residual "catastrophic cascade" mode where a hook hangs for 10 s and 30+ dependent tests inherit the failure tracks as #674.
- Full outdated-dep sweep: fastify 5.9, sharp 0.35.2, typebox 1.3, vite 8.1, framer-motion 12.42, i18next 26.3.4, playwright 1.61.1, react-router-dom 7.18.1, @tanstack/react-query 5.101.2, plus eslint 10.6 on server / converter and typescript-eslint 8.62; @types/node bumped 25 → 26 to match the Node 26 CI + runtime.
- Review-driven cleanup pass across 7 lenses (layout, dead-code, comments, docs, types-errors, react patterns, server surface). Bugfixes above; also stripped ~130 `#NNN` ticket refs from source comments (two of which shipped in the public OpenAPI dump); doc drift caught up (server/README.md route inventory, DB-driver docs, theme list, per-instance script list); dead-code deletions across react-app + server. Closes #671.

### Docs

- Top-level `README.md` reorganized around the three audiences (visitor / operator / contributor) — Contents lists per-lane entry points, "What it looks like" surfaces the live-example links + a stub `docs/screenshots.md`, "Architecture" carries a mermaid diagram of the converter / server / SPA boundary. New `e2e/README.md` documents the e2e workspace. Closes #283.
- `docs/screenshots/` now ships year-calendar / month-calendar / photo-modal / stats captures from a fixture under `docs/fixtures/screenshots/`. Seed + capture scripts are reproducible (`npx tsx seed.mjs && npx tsx capture.mjs`); the 7 placeholder photos can be swapped for AI-generated replacements per `docs/fixtures/screenshots/PROMPTS.md`. Closes #661.
- Cross-host SSO endpoints and the multi-instance shared-`SECRET` deployment pattern documented in server/README.md and SETUP.md.
- `react-app` eslint's pinned-to-major-9 constraint (until `eslint-plugin-react` ships an eslint-10 peer range) documented in `react-app/eslint.config.js` and AGENTS.md's Footguns.

## [0.18.0] - 2026-06-19

### Operator

- **Breaking:** the `.env` fallback path for the SPA's runtime defaults (`DEFAULT_GALLERY`, `DEFAULT_THEME`, `DEFAULT_LANGUAGE`, `INITIAL_GALLERY_VIEW`, `FIRST_WEEKDAY`, `BETA_FEATURE_<NAME>`) is gone — the `meta` table is the only source. **Upgrade step:** for each of these you currently set in `.env`, run `bin/meta.ts set instance_<key> <value>` (or edit at `/m/instance`) before upgrading past this version. The env entries are no longer read; leaving them in place silently does nothing. The new-gallery `default_language` seed now reads `instance_defaultLanguage` from the meta table (falling back to `en` when unset) instead of the env var. Closes #609.
- New `/m/operations` admin page surfaces converter activity: recent events (intake + geocode), recent failures, and pending-queue counts (inbox files + photos awaiting geocode). Closes #495.
- `bin/photo.ts` subcommand surface tidied for consistency with the rest of the operator scripts. Closes #376.
- Frontend security audit pass (#217): no critical findings; OSM attribution links switched from http to https; two follow-ups filed (#647 JWT to HttpOnly cookies, #648 enable CSP).
- Auth tokens now travel as HttpOnly cookies (`pd_access`, `pd_refresh`; `Secure`, `SameSite=Lax`) instead of being persisted by the SPA. Closes #647. The Authorization-bearer path and the body-token return values stay in place for one cycle so cached SPA bundles and pre-cutover localStorage carry-over cleanly migrate themselves; both are slated for removal before 1.0 (follow-up #650).

### Developer

- `vitest --coverage` wired up in the server and react-app workspaces (`npm run coverage`). Closes #194; no CI gating attached.

## [0.17.1] - 2026-06-17

### Frontend

- Stats State and City tables localize the missing-value bucket label — previously leaked the literal `"unknown"` sentinel from the server's stats compute through `format.subdivisionName` / `format.cityName` to the table cell.
- `stats-unknown` label values refined to locale-natural strings: `Unknown` (en), `Tuntematon` (fi), `不明` (ja); previously `N/A` on en + fi (the same string, not really localized) and `未定` (ja, "not yet decided" — imprecise).
- Subdivision name overlay covers Estonia (15 counties), Liechtenstein (11 municipalities), and Luxembourg (12 cantons) in en + ja; Estonia in fi (Finnish exonyms with `-maa` suffix). Previously these countries resolved their state codes to the raw ISO 3166-2 string.

### Operator

- Dependency updates across server / converter / react-app (typebox 1.1 → 1.2, sharp 0.34 → 0.35, @fastify/compress 8 → 9, @fastify/swagger-ui 5 → 6, react-easy-crop 5 → 6, plus various patch + minor bumps); clears the vite + launch-editor advisories. The eslint 9 → 10 major is held back — eslint 10's transitive `resolve@2.0.0-next.7` ships a `node-exports-info` dep npm fails to install on this workspace, breaking `eslint-plugin-react`.

## [0.17.0] - 2026-06-16

### Admin

- New `/m/instance` page edits instance identity (`name`, `description`, `cdn`, `image`) and SPA runtime defaults via a `meta` table that takes precedence over the legacy `.env` keys (kept as fallback until 1.0). Closes #513.
- Esc anywhere in `/m/*` walks one step up the breadcrumb; stacked modals still close themselves first via capture-phase listeners. Closes #612.
- Manage item routes open as modals layered over their list page with a view/edit toggle and an edit→view→close→breadcrumb Esc walk-up; the gallery item modal merges Properties/Access tabs into one shared Frame. Closes #606.
- Manage view/edit surfaces use a shared bordered Section primitive; PhotoDrawer opens as a modal with prev/next nav, a combined Photo overview panel, split Gear/Exposure sections, and editable shutter (accepts `0.008` or `1/125`) + ISO. Closes #605.
- PhotoDrawer's dirty-state confirm now covers every close path (Esc / backdrop / X) in both routed and inline modes. Closes #624.

### Frontend

- Photo `disp_width` / `disp_height` columns dropped; the modal reads aspect ratio from `orig_width` / `orig_height` instead. Part of #262, closes #614.
- Photo modal `<img>` emits a `srcset` from the `photo_rendition` ladder so the browser picks the best fit per viewport. Closes #615.
- Converter renditions ladder is operator-configurable via the new `renditions` meta key (editable from `/m/instance`); intake writes each profile and registers a `photo_rendition` row. Closes #616.
- Global Stats (`/stats`, admin) gains the Evolution chart in every trendable category's modal. Closes #602.
- Stats Evolution chart adds `weekday` and `hour` as trendable categories. Closes #629.
- Manage list pages preserve scroll position when an item modal opens / navigates between siblings / closes, and the body underneath locks while a modal is up. Closes #630.
- `/m/photos` filters move into a modal with an active-filter strip in the header; the 360px sidebar + mobile FAB collapse into one filter UX across viewport sizes. Closes #631.
- Finnish localization cleanup: `geocoded_state_code` falls through `ISO3166-2-lvl4 → lvl6 → lvl7 → lvl8` (Estonia, Luxembourg, Liechtenstein), the per-language address blob drops when the city fails the script rule, and the now-redundant hand-curated `cities/` overlay layer is removed. Closes #485, closes #362.
- Per-photo visibility: PhotoDrawer Private switch + `/m/photos` bulk Set-private/public; `/m/access` grows a per-gallery Private column granting `can_see_private`; public Photo modal shows a Private badge to viewers who can see it. Closes #480.
- Editor-tier "Manage this photo" / "Set as gallery icon" buttons on the public Photo modal, gated by `user.isGalleryEditor(galleryId)`; `e` toggles the in-place editor overlay. Closes #575.
- Photo modal zoom plumbing (wheel + pinch + `+`/`-`/`0`) removed — srcset's higher-resolution variants cover the zoom-into-detail use case.
- Stats charts gain a `--primary-color` hairline border per band, and the map's marker-cluster fills swap to theme-aware `--primary-color` / `--header-color`, so the gradient endpoints and pastel cluster defaults no longer wash into the chart / map background on grayscale or other neutral themes. Closes #590.

### Server

- New `POST /api/v1/stats/evolution` (admin, unscoped) returns per-bucket year-month series across every gallery.
- `photo.is_private` + `user_gallery.can_see_private` / `group_gallery.can_see_private` gate the photo on every read path; flipped via `PUT /api/v1/photos/:photoId` and the `bin/{user,group,photo}.ts` CLIs.
- `GET /api/v1/photos/:photoId` opens to gallery-editors on at least one of the photo's galleries; the cross-gallery list `GET /api/v1/photos` stays admin-only.

### Operator

- `bin/instance.ts` prompts on a TTY after a fresh bootstrap to create the first admin user; `--auto` / non-TTY runs print the equivalent instructions. Closes #557.
- New `bin/photo-rerender.ts` feeds the `photo_rendition` table from disk via `scan` / `generate <name>` / `prune` subcommands, all dry-run unless `--apply`. Closes #617.
- Rendition layout collapses onto `photos/display/<maxDim>/<id>.jpg`: the `photo_rendition.name` column drops and the `renditions` meta key becomes a bare integer list. **Upgrade step:** `cd <instance>/photos/display && mkdir 1500 && mv *.jpg 1500/` before restarting the server past this version.
- `bin/instance.ts --edit` walks every configurable `.env` key, prompts for a new value (default = keep); SECRET is read-only (rotating it invalidates sessions). Closes #537 (the standalone slice).

## [0.16.0] - 2026-06-13

### Frontend

- Tapping an active filter value chunk in the strip now opens the modal scrolled straight to that category's card (and expands its topic if it was collapsed) — the old in-place "click to edit" workflow #342 originally asked for, in the new modal-driven shape. The × on each chunk still removes; the rest of the strip still opens the modal at the top. Closes #342.
- Hybrid gallery sources get an admin-UI surface. Real / hybrid galleries grow a "Source galleries" section on the manage page: a picker filtered to real galleries (the model enforces "sources must be real" — UI pre-empts), an ordered list with up / down / × per row, and a hint that clearing the list reverts the gallery from hybrid back to real. View mode shows source links; edit mode shows the picker + reorder controls. Saving with non-empty sources stamps `type='hybrid'` server-side via the existing `applyVirtualSources`; an empty array reverts. Closes #568.
- Filter widget redesigned: the topic/category/value nested-`<select>` adders retire in favour of an inline strip (italic "Category: value" chunks with hover-X) that opens a centered modal of per-category cards. Each card shows the top values by photo count under the active filter; a "Show all N" sub-modal browses the natural-sort universe for picking values that don't currently match. Active filters always render; inactive 0-count chips dim rather than disappear so multi-select expansion stays one click away. Strip + modal both expose a one-click "Clear all". Closes #560.
- Stats evolution chart redrawn as a stacked area: bands carry per-period counts (not cumulative), datasets sit in natural numeric / alphabetic order so adjacent bands hold adjacent values, and the topmost line traces the total per period. A month/year granularity toggle (persisted via `localStorage`) collapses the x-axis when a per-month resolution is too noisy. The tooltip narrows to the top 10 contributors at the hovered period with a `+ N more` footer. Linear-scale categories (focal length / aperture / exposure time / ISO / EV / LV / resolution) step through the same `colorGradient(header-background, header-color)` palette the other Stats charts use; categorical ones (lens, camera, country, …) hop through it at a golden-ratio coprime stride so adjacent dataset indices land far apart on the palette. Closes #549.
- Filter widget gains range filters for continuous exposure categories: focal length, focal length (35mm-eq), aperture, exposure time, ISO, EV, LV. Each card renders a single horizontal list of formatted chips (`f/2.8`, `1/200`, `ISO 800`) drawn from the universe values; tap-an-endpoint designates that side as the "anchor" (the fixed end) and any other tap moves the free end — same gesture covers extending outward and shrinking inward, no modifier needed on PC or touch. The anchor chip inverts colors so it's unmistakable. A bold status line beneath the chips spells the current selection, and the strip shows the range chunk in the same vocabulary (`Aperture: f/1.4 – f/4`). Closes #264.
- Filter widget city chips read cleanly: the qualifier is appended only when two cities share a display name (matching the Stats path), and when it is, it's the localized region or country name rather than the raw subdivision code (`Springfield, Illinois` not `Springfield, US-IL`). Closes #593.
- Saved-filter editor consolidated onto each virtual gallery's own edit page: the `<Builder>` from the live filter widget is now prop-driven and shared, so the operator picks chips + ranges + dates with the same tool whether they're narrowing the public viewer or shaping a saved view. The source gallery's manage page becomes a directory of child virtual galleries (links + a "Create virtual gallery" button); the actual filter editing lives at `/m/galleries/<virtual-id>`, with the parent linked at the top and numeric ranges supported (joining `filter` + `dateRange` in `SavedFilterDefinition`). Topic sections in the Builder collapse to keep the editor compact, with an active-filter count badge per topic; the date-range card now shows a primary-color border when active and a bolder × clear button. Closes #563.

### Server

- `/api/v1/gallery-photos/<id>/filter-values` and `/api/v1/filter-values` move from GET to POST so the active filter + dateRange can travel as the body; responses gain `categoryCounts` (per-value photo counts under the active filter) alongside the existing `categoryValues` universe.
- `numericRanges` joins `filter` and `dateRange` in every photo/stats/filter-values request body — half-open `{min?, max?}` per kebab-case category, AND across categories. Evaluated by a new `matchesNumericRanges` predicate in `photo-filter-eval`. Threaded through `queryFilteredPhotos`, `queryFilteredPhotoCounts`, `queryFilteredPhotoNeighbors`, `queryGalleryFilterValues`, `queryGlobalFilterValues`, `getGalleryStats`, `getGlobalStats`, and `getGalleryEvolution`; cache-bypass mirrors the dateRange path.

## [0.15.2] - 2026-06-12

### Bug fixes

- `<Full>` now resolves the actual last photo when a gallery has `initialView: "photo"`; previously fell through to the month-of-lastDay view because the in-memory photo array was dropped in #532 and the new `lastPath` couldn't synthesize the URL. `<Full>` does one extra `/query` against the last day to pick the id; picker callers (N gallery cards) still take the month fallback to avoid fan-out. Closes #578.
- Photo modal's neighbors + per-id queries now wire `AbortSignal` through `getNeighbors` / `getOne`, so rapid prev/next nav cancels in-flight fetches instead of racing them. Closes #577 (partial — placeholder-data tightening deferred for a typing issue).

### Server

- `setValidatorCompiler(TypeBoxValidatorCompiler)` replaces Fastify's default Ajv across every endpoint, removing the `coerceTypes` path that silently turned `null` into `false` / `0` / `""` against `Type.Union([X, Null])` schemas. The local `BooleanOrNull` / `NumberOrNull` workarounds from 0.15.1 retire — callers go back to plain `Type.Union([Type.X(), Type.Null()])`. The latent `FilterKey` coercion (silent stringification of every alternative) is fixed as a side effect; downstream filter eval was already forgiving so no user-visible change beyond schema-and-runtime alignment. Closes #571.

### Frontend

- The `/m/*` admin surface and `/s` global stats are now lazy-loaded — public visitors drop ~615 kB / ~172 kB gzipped off the main bundle (1 MB → 387 kB raw, 287 kB → 115 kB gzipped). Admin pages fan out into per-page chunks loaded on demand. Closes #573.

## [0.15.1] - 2026-06-11

### Bug fixes

- Body fields typed as `T | null` were silently coerced to `0` / `false` by Ajv's default `coerceTypes: 'array'` — the union's null branch never got considered. Affected `hideMap` on `PUT /api/v1/{user,group}-gallery/...` (selecting "Default" persisted `0` / Show, and operators couldn't restore it to NULL via the UI) and `latitude` / `longitude` / `altitude` on `PUT /api/v1/photos/:id` (sending null silently wrote `0` instead of clearing). New `BooleanOrNull()` / `NumberOrNull()` helpers in `lib/schema-utils.ts` use `Type.Unsafe<T | null>({ type: ["X", "null"] })` to sidestep the coercion. The broader `setValidatorCompiler(TypeBoxValidatorCompiler)` migration that resolves the class of bug is filed against 0.16 as #571.

## [0.15] - 2026-06-11

### Server

- `bin/instance.ts` positional is the instance directory, resolved via `path.resolve()` against cwd — `dev` and `./dev` both mean `<cwd>/dev`; `../sibling` and absolute paths resolve as expected. `--base` is gone (the positional itself encodes the parent). New `--name <name>` overrides the logical instance name (default: dir basename); honored on bootstrap and on re-runs (writes through to `INSTANCE_NAME` in `.env`). Part of #537.
- Saved filters / sub-galleries (#285): a saved filter is a third kind of gallery (`gallery.type='saved_filter'`) anchored to one real source gallery + a stored `(filter, dateRange)` baseline (`gallery_saved_filter` side table, migration 024). Surfaces in `/api/v1/galleries` like any other gallery, browseable at `/g/<saved-filter-id>` with the baseline applied server-side; user pills layer on top via the existing per-view filter envelope. CRUD endpoints stay nested under the source at `/api/v1/galleries/<gallery>/filters[/<id>]`. ACL inherits from source (extend, never narrow). Admin: `bin/gallery.ts filter list / add / remove / update` and the gallery edit page's Saved filters section. Closes #285.
- Date-range filter for per-view + stats endpoints: optional `dateRange: { from?, to? }` sibling of `filter` on every body that takes a FilterShape (gallery-photos `/query` / `/counts` / `/neighbors`, photos `/query`, gallery + global `/stats`). Both bounds inclusive `YYYY-MM-DD`, either side optional for half-open. Stats cache bypasses on bounded dateRange. Closes #264.
- Per-language metadata for photo title / description / place and gallery title / description: `photo_localized` (migration 021) and new `gallery_localized` (migrations 021 + 022) hold the overlay rows; the canonical column is read as the active default language's text but isn't reshuffled when the default changes (operator rotates content manually if they want it). `gallery.default_language` is NOT NULL with an `'en'` default; `createGallery` seeds new galleries from `process.env.DEFAULT_LANGUAGE`, which also surfaces through `/api/v1/meta`. Closes #281.
- Virtual galleries (#22): a gallery whose contents are the live union of one or more source galleries' photos, resolved on read with no `gallery_photo` row duplication. New `virtual_gallery_source (gallery_id, source_id, ordinal, PK(gallery_id, source_id))` junction table (migration 020) — one row per (virtual, source) pair, ordered by `ordinal` for the operator's input order; per-source FK to `gallery(id) ON DELETE CASCADE` means deleting a source narrows the virtual at the DB level. `gallery.sources` becomes optional on the model + GET/PUT/POST wire shapes — non-empty array makes the gallery virtual, empty array converts back to real, omitted leaves the type unchanged. The SQLite driver's `loadGalleryPhotos` (and every #406 family method that builds on it: `queryFilteredPhotos`, `queryFilteredPhotoCounts`, `queryFilteredPhotoNeighbors`, `queryGalleryFilterValues`) widens `gallery_id = ?` to `gallery_id IN (resolved_sources)` so virtual galleries Just Work through every read path. Validation: sources may not self-reference, duplicate, point at a non-existent gallery, or point at another virtual gallery (design decision #4 in the ticket — sidesteps cycle detection). Write paths reject on virtual galleries (`PUT/DELETE /api/v1/gallery-photos/<virt>/<photo>` → 422, with the operator-facing message pointing at the source gallery instead). ACL stays the virtual gallery's own — visibility of the union is **not** intersected with source-gallery ACLs, so creating a virtual gallery means thinking about access separately from the sources (see #22 for the broader / narrower scenarios). `bin/gallery.ts create/update` gain a `--source <id>` flag (repeatable) so operators can manage virtual galleries from the CLI without the admin UI; pass `--source ''` on update to convert a virtual gallery back to real. Admin UI is a follow-up. Closes #22.
- Three new `POST` endpoints on `/api/v1/gallery-photos/<id>` — `/query` (filter-narrowed photo list, optionally scoped to year / month / day), `/counts` (per-day `YYYY-MM-DD` → count map for the Year heatmap), and `/neighbors` (previous / next / first / last plus 1-indexed position + total within the active filter, for the Photo modal's carousel and breadcrumb) — share the same FilterShape wire envelope as `/api/v1/stats` and gate on the same gallery-view ACL. (closes #406)
- New `GET /api/v1/gallery-photos/<id>/filter-values?lang=…` returns the per-category value universe (kebab-case to match the FilterShape wire format) plus the city localized-label map. Projection off the cached stats response so warm-cache requests cost nothing extra. (part of #532)
- New `GET /api/v1/gallery-photos/<id>/by-original-filename/<filename>?lang=…` resolves a camera-given filename to its current photo metadata within a gallery's scope. Drives the Photo modal's pre-rename bookmark fallback after the gallery viewer stopped loading the full photo array at mount. (part of #532)
- `/stats` response gains a `geotaggedCount` field — count of filtered photos with usable coordinates. Drives the Stats Location card's inline "N geotagged" so the photo list itself can be lazy-fetched on MapModal open instead of eagerly at Stats mount. (part of #532)
- `/stats` response gains a `byGallery` field — filtered photo counts per gallery, with a `:orphan` key for photos linked to no gallery. The Global Stats `getGlobalStats` model attaches `gallery_photo` link memberships to photos before calling `computeStats`; gallery-scoped `getGalleryStats` leaves the field empty (one-gallery scope is by definition one entry, no breakdown to surface). Link / unlink mutations now invalidate the global stats cache too, since gallery memberships affect the new field. (closes #446)
- New `GET /api/v1/filter-values?lang=…` endpoint — global flavor of the gallery-scoped `/gallery-photos/<id>/filter-values`. Same response shape (`categoryValues` + `byCityLocalized`), admin-only, rejected on hostname-bound instances. Cached under `:global:fv` (and `:global:fv:<lang>` for non-English) alongside the global stats entry; `invalidateGlobal()` sweeps both on photo writes. Drives the GlobalStats filter sidebar without that page having to load the cross-gallery photo array. (followup to #532)
- New `POST /api/v1/photos/query` endpoint — cross-gallery filter-aware photo list. Same FilterShape wire envelope as `/api/v1/gallery-photos/<id>/query`, admin-only, rejected on hostname-bound instances. Drives the GlobalStats Location map's lazy photo fetch so the pins respect the active filter chips. (followup to #532)

### Frontend

- Date-range filter pill in the public gallery + GlobalStats Filters panel (#264). Two native date inputs in an indented stack, half-open allowed (either side optional). Hooks into `useFiltersStore.dateRange` and flows alongside the existing `filter` field into every per-view / stats fetch body.
- Admin UI per-language inputs for photo title / description / place and gallery title / description, plus a "Primary language" dropdown on the gallery form that writes `gallery.default_language`; the default language's overlay row is hidden (canonical input carries that language and labels with the code). Only changed entries land in the PUT body. Closes #343.
- Public gallery views fetch only what they render: Year consumes `/counts` for the heatmap, Month consumes `/query` for the day thumbnails, the Photo modal pulls prev / next / first / last + position / total from `/neighbors`, and the Title bar's map button fetches its in-scope pins from `/query` — all with the active filter applied server-side and `keepPreviousData` smoothing refetches across filter toggles. The legacy `gallery.withPhotos(filteredPhotos)` in-memory filter walk in `Gallery/index.tsx` is gone; filter changes no longer rebuild the whole gallery model. (closes #406)
- Public gallery viewer no longer fetches the gallery's full photo array at mount. Filter pill universe comes from the new `/filter-values` endpoint; gallery-shape helpers (`firstDay` / `lastDay` / `includesPhotos` / `lastPath` / "no photos" check) read off `/counts` via the new `useGalleryCalendar` hook; the Photo modal's current photo resolves via the per-id `/gallery-photos/<id>/<photo>` endpoint with a `/by-original-filename` fallback for pre-rename bookmarks; the gallery-scoped Stats page's Location card shows the inline geotagged count from `/stats` and defers its `/query` photo-list fetch until the user opens the MapModal. For a 10k-photo gallery this drops the gallery-mount payload from O(N) photo rows to a handful of small per-aspect responses. Galleries configured with `initialView: "photo"` now land their gallery-list link on the month-of-lastDay path instead of the specific last-photo URL (pinning to the photo would need an extra round trip beyond `/counts`). Title's map button, Month/Content's per-day photo fetch, and Stats's map photo fetch share one `queryKey` shape (`["gallery-photos-query", galleryId, body]` with `lang` in the body) so identical scopes hit one network request instead of multiple. (closes #532)
- Global Stats Galleries section honors the Filters sidebar. The section now reads the per-gallery filtered counts off `/stats`'s new `byGallery` field instead of walking the cross-gallery photo array client-side. Same queryKey as the sibling `<Stats globalScope>` fetch, so TanStack dedupes — one network call for both sections. Empty `byGallery` (no galleries hit by the active filter) hides the section. (closes #446)
- GlobalStats no longer fetches the full cross-gallery photo array at mount. The filter pill universe comes from the new global `/filter-values` endpoint; the empty-instance signal reads off the response's `categoryValues.year`. The Location map fetch is lazy via the new `POST /api/v1/photos/query` (gated on `mapPhotosWanted`, flipped when the user opens the MapModal) and now respects the active filter chips — toggling the country filter narrows the map pins to match. Brief empty-map flash on first open while the fetch completes; subsequent opens hit the TanStack cache. The legacy paginated `fetchAllPhotos` and `buildUniqueValuesFromPhotos` photo-walking helpers are gone. (followup to #532)

### Bug fixes

- Sidecar intake no longer creates a phantom photo when a `.JPG`-extension file is processed and the operator's JSON sidecar references the lowercase `.jpg` form. The converter now lowercases the extension on `originalFilename` at intake (so the DB stores `foo.jpg` regardless of whether the camera wrote `foo.JPG` or `foo.jpg`), and the `loadPhotosByOriginalFilename` lookup uses `COLLATE NOCASE` as a belt-and-suspenders safety net for any mixed-case rows already in the DB. Photos written before this fix may need a one-shot SQL cleanup — see the PR body for the query.

### Tooling

- `bin/instance.ts` runs the pm2 cycle directly — upgrade mode auto-cycles; new `--cycle` flag in doctor mode handles in-version code changes (e.g. `git pull` against a checkout the `code` symlink already points at). TTY-confirm + `pm2 jlist` sanity check + post-cycle `/api/v1/meta` probe; `--auto` for unattended, `--print-only` falls back to printed instructions. Doctor output reports installed pm2 version; README adds pm2 to prerequisites. Closes #546, #551.

## [0.14.0] - 2026-06-07

### Server

- User / gallery / group ids tighten to a lowercase slug shape: `^[a-z0-9][a-z0-9_-]*$` (lowercase alnum, may contain `_` / `-`, must start with alnum). Schema migration 017 lowercases any existing uppercase ids and cascades the change through the FK columns (`user_gallery`, `user_group`, `session`, `group_gallery`, `gallery_photo`). Login lowercases the typed id before lookup so iOS-autocapitalized "Admin" matches a stored `admin`. INSERT-time pattern validation lives in the model + TypeBox schemas; the migration's PK UNIQUE constraint surfaces existing case-collisions on first run. (part of #476)
- `user` gains a mutable `name` display column and `group.title` renames to `group.name` (migration 018, backfill `user.name = id`), with matching `PUT /users/<id>` body, `bin/user.ts set-name`, and `bin/group.ts --name` flag. (part of #476)
- New `PUT /api/v1/galleries/<id>/icon` endpoint (gallery admin) that crops a photo's `display/` variant into a 1:1 / 160×160 JPEG under `photos/gallery-icons/<id>.jpg` and updates `gallery.icon` to point at it. Uses sharp (new server dep, same version as the converter). `gallery.icon_source` TEXT column added via migration 016 stores `{photoId, crop:{x,y,width,height}}` so the editor can re-open the cropper against the same source and crop rect. Source pool is the gallery's own photos. `bin/gallery.ts delete` (and the matching API endpoint) now removes the icon file too. The display variant — not the original — drives the crop, so icon generation works regardless of whether the server keeps originals on disk. (part of #457)
- New `POST /api/v1/photos/by-ids` endpoint (admin) returning the requested photos in one shot, capped at 500 ids, with host-scope enforced (out-of-scope ids silently dropped). Drives the Manage bulk-edit modal's pre-fill so a 50-photo selection doesn't fan out to 50 individual GETs. (part of #451)
- New `GET /api/v1/photos/audit-counts` endpoint (admin) returning per-predicate tallies (`orphan`, `duplicates`, `countryMismatch`, plus `missing.<field>` for every `MissingField` the filter chips support) over the in-scope catalog. Keys match the photos-page query-string params so the Manage dashboard's audit tiles deep-link to `/m/photos?<key>=…` with the matching chip pre-active. (part of #454)
- New `GET /api/v1/photos/year-months` endpoint (admin) returning per-(year, month) photo counts over the filtered + scoped set, sorted newest-first. Takes the same filter query as `/photos` minus `dateFrom` / `dateTo` (which would tautologically narrow the timeline itself); other chips (orphan / missing / duplicates / countryMismatch / gallery / q) all apply so the bucket set reflects the current filter. Drives the Manage Photos sidebar's month-picker timeline. (part of #455)
- `GET /api/v1/photos/<id>` response now includes a `galleries: string[]` array (the same shape `listPhotos` already decorates rows with), so a drawer opened directly via URL has the same gallery-membership info as one reached through the list. Drives the new drawer Galleries row. (part of #496)
- Gallery-editor tier surfaced on the server. `authorizeGalleryAdmin` renamed to `authorizeGalleryEditor`. Migration 019 renames the ACL column on `user_gallery` and `group_gallery` from `is_admin` to `is_editor` to match the new vocabulary end-to-end (column, schema mapper, dummy driver, models, controllers, API request/response field name `isEditor`, CLI flag `--editor`, react services + Access UIs all flip). `bin/{user,group}.ts grant --admin` becomes `--editor`; `accessLabel` returns `editor` / `view`. New `authorizePhotoEditor(userId, photoId)` resolves whether the caller is global admin OR gallery-editor on at least one of the photo's galleries; `PUT /api/v1/photos/<id>` and `POST /api/v1/photos/<id>/regeocode` switch to it. `POST /api/v1/photos/by-ids` opens to editors too and silently drops ids they can't reach. `PUT /api/v1/galleries/<id>` allows editors but rejects bodies that touch `hostname` (instance-level concern). `DELETE /api/v1/galleries/<id>` and `PUT /api/v1/gallery-photos/<gallery>/<photo>` (link) stay global-admin-only; `DELETE /api/v1/gallery-photos/<gallery>/<photo>` (unlink) and `PUT /api/v1/galleries/<id>/icon` open to editors. Login + refresh responses gain an `editorGalleries: string[]` field — the user's editor-grant gallery ids — for the client to render against. Server still enforces every request; the client list is a rendering hint, not authority. (part of #498)
- `countryMismatch` predicate now also flags rows where `geocoded.countryCode` is set but the operator-set `taken.location.country` is empty — a one-click backfill candidate. The previous strict semantic (both sides set + different) hid any row where the operator slot never got populated even though geocoding had resolved a value. Affects the filter chip, the CLI's `bin/photo.ts audit --country-mismatch`, and the new dashboard tile. The reverse asymmetry (operator set, geocoded empty) stays silent — geocoding may simply not have run.
- New "no country" sentinel `xx` (user-assigned ISO 3166 code) for photos taken in international waters / outside any nation. `lib/photo-filter.ts` exports `COUNTRY_SENTINEL` and the `countryMismatch` predicate now treats the sentinel as a deliberate "no country" value — the audit no longer flags it as a mismatch against any geocoded country code. `isMissing(country)` already treats the sentinel as set (it's a non-empty string), so the row stops surfacing in `missing-country` too. (part of #486)
- Converter's `geocodeAtIntake` now backfills `taken.location.country` from the freshly-fetched `geocoded.countryCode` when the operator slot is empty. Lets regeocode (single-photo or the new bulk action, #483) double as a fix for the backfill-candidate rows the expanded `countryMismatch` flags. Imports gain the same behavior: when EXIF has no country but Nominatim resolves one, the photo lands with country populated. Operator-set countries are never overwritten. (part of #483)

### Frontend

- Admin photos: bulk-action bar grows an "Edit fields…" button alongside Link / Unlink / Delete; the modal lists every writable field at once with a per-field checkbox, pre-populated from the selection's current values (shared values shown verbatim, mixed values render an italic `<mixed>` placeholder à la Lightroom), and ticked rows are folded into one `PhotoUpdatePatch` looped per-row over the selection. (closes #451)
- Admin photos: bulk-action bar grows a "Regeocode…" button (between Edit fields and Delete) that loops `POST /api/v1/photos/<id>/regeocode` over the selection — same per-row pattern as the other bulk actions. Confirm modal explains that each row clears its `geocoded_*` columns immediately and drops a coord sidecar for the converter daemon to re-fetch out-of-band. (closes #483)
- PhotoDrawer's read-only meta rows for `ID` and `Original filename` grow a small clipboard icon that copies the value via `navigator.clipboard.writeText`; flips to a check icon for 1.5s after a successful copy. Hidden when the clipboard API is unavailable (non-HTTPS dev origins). (closes #484)
- PhotoDrawer country typeahead suggestions no longer get clipped by the photo's map view. The dropdown's `z-index: 10` lost to leaflet's internal panes (200–700) and to its control containers `.leaflet-top` / `-bottom` (1000) that wrap the +/− zoom buttons; bumped to 1100 so the typeahead floats above the map and its controls, while staying below the modal layer (2000) used by the bulk-action backdrops. (closes #488)
- PhotoDrawer geocoded row no longer reads "Not geocoded yet" for photos taken in international waters. Display priority: shared `country / state / city` when city is set; else the first populated maritime field from Nominatim's address blob (`ocean` / `sea` / `bay` / `strait` / `gulf`); else "No location data" when `geocoded.noData` is true (Nominatim explicitly returned nothing); else the existing "Not geocoded yet" (daemon hasn't run). (closes #489)
- PhotoDrawer read-only meta section grows a Galleries row: one chip per gallery the photo is linked to, primary click navigates to `/g/<gallery>/<photoId>` (public gallery view of this photo), small pencil affordance per chip navigates to `/m/galleries/<gallery>` (gallery edit). Orphan photos render a "Not in any gallery" empty-state instead. Removes the dead-end where the global drawer had no jump path back to the gallery side. (closes #496)
- Manage routes collapse: `/m/g/<id>/photos` is gone. All entry points (gallery dashboard tile, galleries list "Photos" action, gallery access "View photos" link, Title bar's "Manage" pill, public Photo modal's edit affordance) now navigate to `/m/photos?gallery=<id>` instead. The Photos page renders the same in every case — the gallery filter chip is pre-active, the sidebar's gallery facet is always available (no more hidden-when-scoped chips), and the bulk-action Link button enables in every context. Host-scoped instances are unaffected: the server already auto-narrows `/m/photos` to in-scope photos, so the same URL fits both the global-admin "see everything filtered to this gallery" intent and the hostname-bound "you only see this gallery" intent. `Manage/GalleryPhotos.tsx` wrapper deleted; `Photos` no longer takes a `galleryId` prop. (closes #497)
- Gallery-editor tier surfaced on the client. `UserModel` carries `editorGalleries` from the server's login / refresh response and exposes `user.isGalleryEditor(galleryId)` (global admin satisfies every gallery). Manage Dashboard scopes its tile set to the editor's galleries (with `Access` hidden — editors don't manage ACLs), short-circuits to the gallery's edit page when there's only one editable gallery, and bounces non-admins off any global Manage route (`/m/galleries`, `/m/users`, `/m/groups`, `/m/access`). `GalleryEdit` hides the Hostname field and the Delete + Access affordances for non-admin; `toPatch` omits `hostname` when the form rendered without it. Bulk-action bar hides Link + Delete for non-admin (the others — Unlink, Edit fields, Regeocode — work for editors with server-side per-photo gating). (part of #498)
- PhotoDrawer and the bulk Edit fields modal share a `CountrySelect` typeahead that pins a "No country" option at the top of the dropdown (under the "Clear" option when a country is set). Matches the new `xx` sentinel from `country-sentinel.ts`. Saves the literal `xx` into `taken.location.country`. Gallery `MetadataPanel` and `Thumbnail` render the localized "No country" label instead of the raw `XX`, and skip the `FlagIcon` (no real flag exists for the sentinel). Stats country grouping and `SummaryModal` thread the `t` function through so the label renders correctly in their tooltips and tables. i18n key `country-sentinel-label` in en / fi / ja. (closes #486)
- Manage Photos sidebar grows a Timeline section below the date-range inputs: one row per year that has photos in the current filter set, click to expand into a 4×3 grid of month cells. Picking a month sets `dateFrom` to the first day and `dateTo` to the last day; clicking the active month again clears the range. Shift-click a second month to extend the range to the union (works across years if the operator has both year rows expanded). Multi-month ranges highlight every cell inside the span so the operator can see the selection at a glance. Bucket counts (the total per year, per-month inside the expanded grid) recompute against every other filter chip so the timeline reflects "of the currently-filtered photos, this many landed in YYYY-MM" rather than the whole catalog. The expanded year auto-tracks single-month selections; multi-month ranges leave the operator's expanded year alone. New `month-short-{1..12}` i18n keys in en / fi / ja. (closes #455)
- Manage dashboard grows a "Catalog audit" tile strip above the navigation tiles, one card per non-zero filter-chip predicate (orphan, duplicates, country mismatch, missing-{taken,coords,place,country,author,title,description}). Clicking a card lands on `/m/photos` with the matching chip pre-active. Cards with count zero are hidden so the strip reads as "what's still to fix". `state-code` is intentionally absent — the Photos page filter chip list excludes it (countries with no ISO-3166-2 subdivisions permanently match with no operator-editable fix), so a tile would land on an unfiltered view; CLI audit (`bin/photo.ts audit --missing state-code`) keeps the surface. Drawer save, delete, regeocode, and bulk actions invalidate the count query so the strip stays current as the operator works. (closes #454)
- Manage Users list and edit form surface the new `user.name` column; Manage Groups + GroupEdit / GroupCreate rename "Title" → "Name"; access subject pickers append `— name` after the id when one is set. (part of #476)
- Global Manage / Stats surfaces hide on hostname-bound instances. The server-side `requireUnscoped` guard (#386) rejects cross-gallery admin endpoints on a bound hostname with a 404, but the SPA was still rendering the Dashboard tiles, the UserMenu Statistics entry, and the landing-page Statistics shortcut card — clicks 404'd silently. New `useHostScope` hook reads the host-scope from the same primitive the breadcrumb / picker use; Manage Dashboard swaps its global tile set for the bound gallery's tiles (edit / photos / access) and single-gallery scope auto-redirects `/m` straight to `/m/g/<id>`; visiting any global Manage route bounces to `/m`; UserMenu drops the Statistics entry; landing-page drops the Statistics card; `/s` redirects to `/g`. (closes #462)
- Gallery editor's icon field swaps the path input for a cropper. Adjust button opens a modal with `react-easy-crop`; the operator picks a photo from the gallery's own grid, pans / zooms / locks a 1:1 square crop, saves. The server renders the icon JPEG and stores the source + crop rect alongside, so re-opening the cropper later loads the same source with the saved rect ready to tweak. Create flow keeps the legacy text input — the cropper endpoint needs a saved gallery row to target; pick from photos after creating. (closes #457)
- Meta-driven config (`PHOTO_ROOT_URL`, `DEFAULT_GALLERY`, `DEFAULT_THEME`, `INITIAL_GALLERY_VIEW`, `FIRST_WEEKDAY`) now syncs during render in `App.tsx` rather than inside a `useEffect`. The previous shape ran the sync after render, so the first render with fresh meta left descendants reading stale module-load values — visible as picker icons resolving against the wrong root URL on cold-load of `/g`. Beta-feature modes (zustand state) keep their effect, since those writes do trigger downstream re-renders.
- Home button always lands on the tile picker. The no-galleryId redirect ladder (single-visible-gallery → `DEFAULT_GALLERY`) moves off `/g` and onto `/` (the bare-instance landing). `/g` becomes pure picker. Direct visits to `/` keep the smart-redirect behavior; clicking Home from inside a gallery (on instances with a `DEFAULT_GALLERY` or a single visible gallery) no longer bounces straight back into the same gallery. Manage and Global Stats Home buttons retarget to `/g` for the same effect. (closes #468)
- Access add-grant rows on `/m/access` and `/m/g/<id>/access` now label the Inherit / Show / Hide dropdown with "Map visibility" so the three context-less words don't make the operator guess what the select does. Per-row controls inside the access table stay unchanged — their column header already disambiguates. (closes #464)
- Identifier inputs (login username, new user / gallery / group ids, gallery hostname regex) opt out of mobile autocapitalize / autocorrect / spellcheck via `autoCapitalize="none"`, `autoCorrect="off"`, `spellCheck={false}`. iOS Safari was capitalizing the first letter of the username on the login page, producing `Admin` for a case-sensitive lookup that expected `admin`; the same default applied to every other identifier-shaped field. Free-text fields (title, description, place, country typeahead) unchanged. (closes #465)
- Manage admin UI mobile / small-screen pass: Access / Galleries / Users / Groups tables wrap in an `overflow-x: auto` `TableScroll`, Photos page renders Prev / Next pagers both above and below the grid with 44px touch targets, Access table drops its Type column for a user/group icon prefix on the Subject id and centers the Editor + Map controls under their headers, the row-remove × swaps to a trash icon, `Th` / `Td` padding tightens under 640px, "Map visibility" → "Map" / "Inherit" → "Default" in en/fi/ja, and the Manage breadcrumb gains a gear icon to match the `GlobalStats` parity. (closes #412)
- Manage Photos grid gains a touch / pen multi-select gesture: long-press a tile (~400ms, gated off mouse so the desktop click → drawer flow is unchanged) anchors a range and enters paint-sweep mode, where the finger's current tile becomes the head and every tile between the two ends in page order (including any the finger physically skipped) adopts the same outcome (select or deselect); dragging back contracts the range against the pre-sweep baseline. Once selection is on, a horizontal drag from any tile starts the sweep without a second long-press; vertical drag falls through to native page scroll. The page auto-scrolls while the finger sits within 80px of the top or bottom edge of the viewport so a many-tile range can grow across screens without lifting. (closes #452)
- Instance `DEFAULT_THEME` (from `/api/v1/meta`'s `defaultTheme`) now actually applies on the Manage and Global Stats surfaces. The meta-to-config side-effect runs *after* render, so the first render with fresh meta still saw `config.DEFAULT_THEME = "blue"` (the hardcoded module-load baseline) and the mutated value never triggered another render. App.tsx, Gallery/index.tsx, and GlobalStats/index.tsx now read `meta?.defaultTheme` directly, falling back to `config.DEFAULT_THEME` only when meta hasn't resolved yet. GlobalStats also drops its own `<Global>` since the App-level one now handles theming for every route.

## [0.13.0] - 2026-06-06

### Server

- Coord-change geocoded-clear is now consistent across every path that mutates `taken.location.coordinates`: the admin `PUT /api/v1/photos/<id>` already did it (#415); the converter's JSON-sidecar `processJson` now does it too (was only refilling via `geocodeAtIntake` and only when `REVERSE_GEOCODE` was enabled — a sidecar with the feature off, or a failed Nominatim fetch, would leave stale geocoded values pinned to the previous location); and `bin/photo.ts update --latitude / --longitude / --altitude` gains the same semantic. Shared `coordsDiffer` / `mergeCoords` / `readCurrentCoords` extracted to `server/lib/photo-coords.ts` so the three call sites can't drift.
- New `POST /api/v1/photos/<id>/regeocode` (admin) clears `geocoded_*` and drops a coord sidecar for the converter daemon to re-fetch — "this row's geocoded data drifted, refresh as-is". The admin photo drawer's read-only section grows a small "Refresh" button next to the geocoded row that hits this endpoint. `bin/photo.ts regeocode <id>` mirrors it for the CLI.
- Reverse-geocode cache now stores the raw Nominatim response and re-runs `extract()` on every read. Previously the cache stored the extracted struct; when `extract()` learned a new field (e.g. `stateCode` in May's disambiguation work), existing cache files predated the field and silently served undefined — leaving the matching DB column NULL even though Nominatim's data was present in the archived `address` blob. Cache files written under the old shape stay readable (their top-level `address` is what `extract` consumes either way), so no cache wipe is required to apply the fix.
- `bin/photo-geocode.ts` gains a `--wipe-cache` flag — dry-run by default, opt-in to delete via `--apply`, confirmation prompt unless `--yes`. Wipes every per-lang JSON under `$GEOCODE_DIR/cache/`; doesn't touch DB rows or photos. For the rare case the operator wants to force a Nominatim re-fetch.
- SPA fallback handler now serves `index.html` for `/m`, `/m/*`, `/s`, and `/s/*` in addition to `/g` and `/g/*` — refreshing or deep-linking any admin / stats URL no longer 404s at the server. Previously only `/g` routes were covered, so the admin and stats surfaces (added during 0.13) silently broke when the SPA wasn't entered through the gallery side.
- `loadGalleryPhoto` in the sqlite3 driver was building `WHERE id IN (…) AND AND id = ?` — a SQL syntax error that `requirePhotoInScope` then silently swallowed and surfaced as 404 on every photo detail request under a host-scoped gallery. Drop the stray "AND " prefix on the second predicate; add a regression test against a real in-memory sqlite (the dummy driver had its own correct implementation, so the existing test suite missed it).
- `upsertUserGallery` / `upsertGroupGallery` built `ON CONFLICT … DO UPDATE SET` with an empty SET clause when the caller passed neither `is_admin` nor `hide_map` — a SQL syntax error. Switch to `DO NOTHING` in the empty-set case so "ensure the row exists" is a valid call shape.
- sqlite3 driver gains parity tests across every exported function (meta, user, session, access cascade, group + group-gallery, gallery, gallery_photo, photo + originalFilename + orphan / audit / geocoded / localized / rename). The dummy driver kept its own parallel implementation, which masked the SQL bugs above — driver-level tests now exercise the real SQL against `:memory:` so future regressions land at test time, not in prod.
- `photo.exif_at_intake` TEXT column (migration 014) captures the camera's full EXIF / properties blob at converter intake; the admin photo drawer surfaces a per-field "↺ revert to EXIF" affordance, and gates EXIF-derived edits with a "no backup" unlock on rows that pre-date the column (NULL blob). (part of #416)
- `PUT /api/v1/photos/<id>` with changed coordinates now synchronously clears the row's `geocoded_*` columns + drops a JSON sidecar into `photos/inbox/`, so the running converter daemon picks it up and refreshes the geocoded fields via Nominatim. The operator never sees stale geocoded values pinned to the previous coords. (closes #415)
- `GET /api/v1/photos` accepts filter query params (`gallery`, `orphan`, `dateFrom`, `dateTo`, `missing`, `duplicates`, `countryMismatch`, `q`) and returns a paginated `{ photos, page, pageSize, total }` shape sorted newest-first; predicates lifted into `server/lib/photo-filter.ts` so `bin/photo.ts audit` and the admin endpoint share one definition. (part of #10)
- ACL user groups — `group` / `user_group` / `group_gallery` (migration 013) compose into the access cascade as another positive-grant source, exposed via `/api/v1/groups` + `/api/v1/group-gallery` and routed through `bin/{user,group,gallery}.ts` as `bin/access.ts` retires. (closes #270)
- ACL simplification — access collapses to a global `user.is_admin` flag plus per-(user, gallery) `is_admin` boolean rows; pseudo-galleries (`:all`, `:public`) and NONE deny rows drop out; migration 012 promotes the legacy data. (closes #394)
- Virtual-host scope — requests on a `Host` matching a gallery's `hostname` regex narrow both reads and writes to that gallery; cross-gallery admin ops 404; the SPA mirrors the scope client-side. (closes #386)
- Retired the `:private` pseudo-gallery — orphan visibility moves to the admin UI's orphan filter; the alert theme stays. (closes #385)
- Mutation endpoints (`POST` / `PUT` / `DELETE`) shipped across `/api/v1/{meta,users,galleries,photos}` with TypeBox-validated bodies and proper status codes. (closes #222)
- Photo mutations are field-locked to the override set `bin/photo.ts update` exposes; EXIF and `geocoded.*` columns reject with 400 and stay owned by the converter and `photo-geocode.ts`.
- Fastify's default `removeAdditional: 'all'` is replaced with `false`, so routes opting into `additionalProperties: false` reject unknown body fields instead of silently dropping them.
- `models/user.ts` consolidates the bcrypt-hash + secret-rotation + cascade logic so user / gallery / photo `DELETE` go through the same path from CLI and API.
- Meta `key` is locked to a schema-seeded enum (`name | description | cdn | image`); internals like `schema_version` are reachable only via `./bin/meta.ts set --force`.
- New `/api/v1/user-gallery` resource — `GET /` (with `userId` / `galleryId` filters), `PUT /:userId/:galleryId`, `DELETE /:userId/:galleryId`; admin-only.

### Frontend

- Six new built-in themes: Amber (warm orange / burnt gold) and Lavender (cool violet) fill color-wheel gaps in the Colored group; Sage (muted dusty green) and Slate (mid-gray with a deep-slate header) sit between Colored and Neutral; Midnight (navy-tinted dark) and Espresso (warm brown-tinted dark) round out the Dark group with chromatic warmth that `dark` and `amoled` don't offer. None apply a CSS filter to the photos themselves — only `grayscale` retains the photo-filter behavior; the new entries leave photos untouched and only tint the UI chrome. (closes #279)
- Theme picker becomes a shared swatch grid component used in both the UserMenu and the gallery editor. Each tile renders in its own theme's three lead colors (page background, header band, primary text glyph) so the palette is scannable at a glance; the selected tile gets a thick primary-color border plus a check overlay; the theme's display name shows under each tile. Categories stay grouped (Colored / Neutral / Dark / Statement). UserMenu's picker also previews live on hover — moving away or closing the menu restores the committed value; clicking commits as the user preference. Gallery editor's picker updates form state only (save commits). The theme `<Global>` lifted to App.tsx so the user-preference repaint applies on every route, not just Gallery / GlobalStats — without it the picker had no visible effect when used from `/m`. (closes #458)
- Admin Photos page gains multi-select with bulk actions. Each tile carries an always-visible checkbox affordance (top-left); selecting one flips the grid into selection mode implicitly — further tile clicks then toggle selection. With nothing selected, clicking a tile opens the edit drawer (the conventional gallery-grid affordance for "edit this one"). Shift-click extends a range from the last toggle anchor regardless of mode. The result-summary row exposes a `Select page` / `Clear page` shortcut, always visible. When the selection is non-empty, a bulk-action bar appears above the grid with Unlink from gallery, Delete, and (cross-gallery view only) Link to gallery; each action opens a centered modal and loops the existing per-row endpoint sequentially with inline progress + error. The Link button is hidden inside `/m/g/<id>/photos` — linking is conceptually a cross-gallery action and belongs on `/m/photos`. (part of #10)
- Gallery editor theme picker now mirrors the user-menu picker: grouped by category (Colored / Neutral / Dark / Statement) in canonical manifest order, with each option labeled by display name rather than the raw enum id. The hardcoded arbitrary order is gone; both pickers now read the same `theme.manifest`. Admin photos page's gallery facet + bulk picker also sorts galleries by visible title (not server's id order), since the operator sees titles, not slugs.
- Global Statistics page gains a Galleries section at the top — one row per gallery showing photo count + share, plus an "(no gallery)" row for orphans; clicking a row drills into that gallery's per-gallery stats at `/s/<id>`. `/api/v1/photos` now attaches each photo's gallery memberships to the response so the count is computed client-side without a second fetch. (closes #444)
- Per-gallery stats title bar gains a `Statistics` breadcrumb between Home and the gallery dropdown for admins, linking back to `/s` (global stats). Without it, the Galleries-section drill from `/s` into `/s/<gallery>` was a one-way trip. Non-admins are unchanged. (closes #447)
- Global Statistics page at `/s` — admin-only, aggregates every photo in the catalog (paginated fetch under the existing `/api/v1/photos` endpoint) through the same Stats / Filters UI the per-gallery `/s/<gallery>` view uses. The shared `uniqueValues` build moves out of `Gallery/index.tsx` into `lib/uniqueValues.ts` so the two pages can't drift. (part of #404)
- Landing page gains admin-only quick-access cards for `/m` (Manage) and `/s` (Statistics), shown above the gallery picker. UserMenu picks up a parallel `Statistics` entry next to the existing `Manage` one. Non-admins see no change. Discoverability fix for the global stats and admin surfaces that until now were URL-typing only from the landing.
- Admin UI shell — `/m/*` (global) + `/m/g/<gallery>/*` (gallery-scoped) routes with placeholder sub-pages, a `Manage` tab in the title-bar context group, and a `Manage` entry in the UserMenu, all gated on `user.isAdmin`. (part of #10)
- Public ↔ admin photo navigation closes the loop: a "Manage this photo" floating button on the public photo view (admins only, below the fullscreen button) jumps to the photo's gallery-scoped admin drawer; the admin drawer's header carries a return link back to the same photo's public view. The admin photos grid highlights the open photo's tile and auto-scrolls to the page containing it via a new `photoIdFocus` query param on `GET /api/v1/photos`. (closes #427)
- Admin dashboard at `/m` replaces the placeholder with a grid of nav tiles (Photos / Galleries / Users), each linking to its sub-page; the UserMenu gains a "Manage" entry for admins. The global `/m/*` pages are now reachable without typing the URL or starting from a gallery's Manage pill. (closes #421)
- Admin Users list at `/m/users` replaces the placeholder — rows of id / role (admin badge), Add user button. Click a row to land on `/m/users/<id>` with a read-only summary and Edit + Delete actions; Edit toggles into a form covering password (leave empty to keep) and the global admin flag. Create at `/m/users/new` client-validates the id pattern (must not start with `:`). Self-account password change has its own hint pointing at the existing Change password modal (the admin endpoint rotates the secret and revokes the current session). Deleting cascades user_gallery rows + revokes sessions. (part of #10)
- Admin Groups page at `/m/groups` — list rows of id / title / description; create at `/m/groups/new`; view + edit on `/m/groups/<id>` with a Members section that drops a user-picker and per-row remove icons backed by `PUT/DELETE /api/v1/groups/<id>/members/<userId>`; delete shows an inline confirm panel explaining the FK cascade (memberships + group_gallery grants). Dashboard gains a Groups tile. (part of #10)
- Admin per-gallery Access at `/m/g/<id>/access` replaces the placeholder — two tables (User grants + Group grants) each row exposing the admin flag (checkbox) and map visibility (Inherit / Show / Hide select); changes upsert immediately. Add-grant row at the bottom of each table picks from the corresponding list (filtered to whoever doesn't already have a grant). Remove icon clears the row. (part of #10)
- Admin global Access at `/m/access` — flat sortable table of every grant (user_gallery + group_gallery), one row per (gallery × subject). Columns sort by header click; filter chips narrow by type (user / group), role (admin / view), or gallery. Same inline edit controls per row as the per-gallery page; gallery column links back to that gallery's per-gallery Access view. Dashboard gains an Access tile. (part of #10)
- Admin Photos page (read-only) — `/m/photos` (cross-gallery) and `/m/g/<gallery>/photos` (gallery-scoped) render a paginated thumbnail grid with a faceted filter sidebar (gallery membership chips, date range, audit chips, free-text); filter state is URL-parameterized so a narrowed view is shareable. (part of #10)
- Admin breadcrumb expands to `Home → Manage → Galleries → <id> → <subpage>` with every intermediate segment as a link, so cross-scope navigation between `/m/g/<id>/...` and the cross-gallery pages is one click. (part of #10)
- Admin Photos edit panel — click a tile or visit `/m/photos/<id>` / `/m/g/<gallery>/photos/<id>` to swap the photos sidebar from filters to a writable form (title, description, author, country, place, coordinates (lat/lon/alt), camera-{make,model}, lens-{make,model}, focal, 35mm equiv, aperture); saves go through `PUT /api/v1/photos/<id>`; matching `missing=…` filter chips highlight the empty field and a hint explains the match; geocoded fields surface read-only with a note that they stay stale until `bin/photo-geocode.ts` re-runs. The server's `PhotoUpdateBody` now also accepts `coordinates` and `focalLength35mmEquiv` — EXIF doesn't always carry them and the SPA's crop-factors fallback doesn't cover every body. (part of #10)
- Drawer country field becomes a typeahead picker — reuses the lang-store's `i18n-iso-countries` instance, no new dependency or network call. Stores the alpha-2 code on the form; filters by localized name or code as you type; "Clear country" option above the list unsets. (closes #414)
- Drawer Location section gains an embedded Leaflet map — the marker is draggable and click-on-map repositions it; both write the new coordinates back into the lat/lon inputs. Typing into the inputs recenters the map. Bundled lazily so the leaflet payload doesn't load until the admin opens a photo. (closes #413)
- Admin breadcrumb resolves raw IDs to readable labels (gallery title, photo filename), drops the verbose "Photos in gallery" leaf in favour of "Photos" since the parent crumb already disambiguates, and adds a future-proof `/m/inbox` branch. (closes #422)
- Admin breadcrumb stops emitting a leaf for the open photo on `/m/photos/<photoId>` and `/m/g/<id>/photos/<photoId>`. The photoId in the URL drives the sidebar drawer's open state (so deep-links still work), but the drawer isn't a navigation level — its own header names the photo, the breadcrumb stays at "Photos". (part of #10)
- Admin Galleries list at `/m/galleries` replaces the placeholder — sortable rows showing id / title / hostname / theme, each row links to a per-gallery edit form at `/m/g/<id>` exposing the same field surface as `bin/gallery.ts update` (title, description, icon, epoch + type, theme, initial view, hostname). Save goes through `PUT /api/v1/galleries/<id>`. (part of #10)
- Admin Galleries gains create + delete — "Add gallery" button on `/m/galleries` opens a new-gallery form at `/m/galleries/new` (id field client-validated against the server's pattern; on success redirects to the new gallery's edit page); Delete button on `/m/g/<id>` reveals an inline confirm panel warning that photos go orphan and per-user access rows are removed, then calls `DELETE /api/v1/galleries/<id>` and returns to the list. Edit + create share a `GalleryFormFields` module so the field surface stays in lockstep. (part of #10)
- Stats moves to `/s/<gallery>`, parallel to `/g/<gallery>` (viewing) and the upcoming `/m/` (management, #10); the `:all` / `:public` plumbing retires alongside. (part of #404)
- User-side theme picker in the UserMenu — pick a built-in theme or "Follow gallery default"; persisted per-browser, overrides the gallery and instance defaults. (closes #287)

### Tooling

- `bin/photo.ts` restructures around by-id ops — new `show <id>` / `update <id>` / `delete <id>` subcommands replace the file-driven default, which retires now that the converter owns intake. (closes #400)
- `bin/gallery.ts` switches to explicit subcommands (`list` / `create` / `update` / `delete` / `audit`), so `gallery.ts list` no longer silently creates a gallery called "list." (closes #395)

## [0.12.1] - 2026-05-31

### Frontend

- Photo modal URL with an unknown id no longer spins on "Loading" — the router now redirects to the gallery's month view when the id doesn't resolve. As a bonus, if the URL param matches a photo's `originalFilename` anywhere in the gallery, redirects to that photo's canonical URL (pre-rename bookmarks + "shared the camera filename not the URL" links now resolve).

## [0.12.0] - 2026-05-31

### Frontend

- Photo modal carousel no longer renders the current photo on the right-side slide when swiping past the last photo. `GalleryModel.isFirstPhoto` / `isLastPhoto` now compare by `id()` instead of strict reference equality, matching how `currentPhotoIndex` already works — robust to the gallery model rebuilding between renders.
- Photo modal drag past a gallery edge now stays bounded. The carousel `dragConstraints` were expressed in the wrong reference frame (relative to translate-origin 0 rather than the track's resting `motion.x = -window.innerWidth`), so dragging from the last (or first) photo immediately snapped the track toward 0 and exposed the neighboring slide. Corrected to `[-2 × innerWidth, 0]` with edge variants that lock at rest.
- Photo modal photo no longer animates from oversized to fit-size when opening on viewports wider than the modal's 1400 px max-width. The carousel Slide and Content Root each set `min-width: 0` so the flex-item default `min-width: auto` doesn't let those ancestors grow to the photo Frame's explicit width during initial mount; without it the over-large initial Frame triggered a ResizeObserver feedback loop that shrunk the photo by ~16 px per frame over ~7 frames. Same loop also caused a one-frame stretch of the outgoing photo at the end of the slide animation.
- Photo modal `Content` measures container dimensions in `useLayoutEffect` instead of `useEffect`, so the corrective rect read happens before the first paint.
- Photo modal MetadataPanel's reverse-geocoded line is now hand-assembled per UI language from `geocoded_city` + `geocoded_country_code` only (state and district omitted — data quality across countries / languages isn't reliable enough to bucket on). Western locales (en, fi) render `City, Country 🇫🇮`; Japanese renders `🇯🇵 国 都市` (flag-at-start because the country leads in CJK address order). The flag is always positioned alongside the country name, not at a fixed end of the row.
- `hide_map` privacy toggle now suppresses every location-derived surface — Photo modal location rows (operator place / country flag and geocoded line), the Stats General topic's Country category, and the country / geotagged filter categories (both the new-filter category picker and any already-applied chips). Coordinates and map were already hidden today.
- New City filter category and Stats Places table (under General, gated by `hide_map`) drawn from `geocoded_city`, with each city's country flag alongside; cities are keyed by `(country, state||stateCode, city)` so same-named cities (Springfield IL vs MO, Cambridge UK vs MA) stay distinct, and the displayed label only adds a state / country qualifier when there's a collision in the current dataset. Photos without a geocoded city are omitted entirely (no UNKNOWN bucket). Summary KPIs gain a Cities variety count and a Top City tile.
- New opt-in beta surface (UserMenu → "Beta features") adds a State row to the address line, a State filter category, a Stats State table, and Summary "Top State" + "States variety" tiles. State names come from curated `subdivisions/{en,fi,ja}.json` keyed by ISO 3166-2 (`geocoded_state_code`), dynamic-imported per language. Initial coverage: JP, FI, DE, MY, KR, AU, CA, US (en + ja); fi covers Finnish regions and falls back to en elsewhere.
- Per-language city overlay layered on top of the Nominatim merge. `cities/{en,fi,ja}.json` keyed by `<country>:<en_city>` (Tokio, Soul, Tukholma, Peking, Pietari, …) — overrides apply at every city display surface (metadata address line, filter chip, Stats Places, Summary Top City). Always-on (no beta gate), purely additive. Seed includes the well-known foreign exonyms for fi + ja; entries without overrides fall through to the existing merged Nominatim value.
- `photo_localized.geocoded_city` for `lang=ja` is now ignored at the read merge if it contains no Japanese script (kanji / hiragana / katakana). Nominatim's `?accept-language=ja` falls back to local Latin forms when OSM has no Japanese label, so those values were leaking through as "ja" but were actually English / Swedish / etc. The fallback chain now skips them automatically and lands on the en canonical + city overlay.
- New opt-in beta feature "Focal length 35mm equivalent" (UserMenu → "Beta features") surfaces a `focal-length-eq` filter category and a Stats Settings category keyed by the 35mm-equivalent value. Uses EXIF `FocalLengthIn35mmFormat` when present; falls back to `focalLength × cropFactor` for the small `react-app/src/lib/crop-factors.json` table (currently X100F, 5D Mark II, 30D, GX7, FinePix F50fd — covers ~85% of the gap in the operator's gallery). Unknown body + missing EXIF → `unknown` bucket. Always-on derivation in the model; the beta gate only controls UI visibility, so flipping it on/off doesn't touch the DB.
- Photo modal MetadataPanel polished into a single coherent layout: author moved out of the panel onto a small bottom-left overlay on the photo Frame (only renders when set); description renders below the title; EXIF data flows into a 2-col label / value table (`CAMERA`, `LENS`, `SETTINGS`, `IMAGE`, `LIGHT`) with right-aligned headers; operator place keeps its own row separate from the geocoded address line (mixing them jumbled CJK ordering); coordinates row dropped (the embedded map carries that signal); map sits next to the address instead of after the EXIF table; epoch (age / day-index) lifts up under the description and gets its own slightly-more-prominent row at 85% white instead of the muted 55%; operator place / address / epoch rows right-align to visually separate the "where / when" context from the left-aligned title / description story block. Panel pinned to a fixed 360 px width so short content doesn't shrink the embedded map. (closes #354)
- Stats "Exposure" topic splits into three narrower topics — Settings (aperture · shutter · ISO · focal length), Image (resolution · aspect ratio · orientation), Light (EV · LV). The previous lumped category mixed per-shot capture parameters with derived image properties under one name; the split matches how the MetadataPanel renders the same data on the photo modal.
- Stats expanded modal in "By value" sort mode now drops the "Other (N+)" aggregation entirely and shows every actual value. `transformData` stashes an unlimited chart-data variant on the truncated default; `Charts.tsx` swaps in the full data when `sortMode === "value"`. The "Top" mode still aggregates the long tail, since that's what keeps the chart readable at a glance.
- `EpochAge` renders a localized "0 days" string when the photo is the same day as the gallery epoch instead of emitting the raw `0days-long` key — the same-day fallback was calling `t()` without a `count` parameter so i18next couldn't resolve the plural suffix.

### Server

- `GET /api/v1/gallery-photos/:galleryId` and `GET /api/v1/gallery-photos/:galleryId/:photoId` accept a `?lang=<code>` query parameter. When present and non-`en`, the response merges `photo_localized` rows over the EN-canonical geocoded fields. `db.loadGalleryPhotos` / `loadGalleryPhoto` propagate the parameter. Without `?lang=`, behavior is unchanged.
- `db.upsertGeocoded` auto-fills `photo.country_code` from the geocoded value when the operator hasn't set one. Going forward only — no migration backfills existing rows. Keeps the operator-side country filter and Stats topic uniform across photos with coords, regardless of whether the operator manually assigned a country.
- New `photo.geocoded_state_code` column (schema migration `008`) stores Nominatim's ISO 3166-2 subdivision code (`JP-13`, `US-MA`, …) — language-independent, so it lives on the photo row, not `photo_localized`. Migration backfills the column from the JSON in `geocoded_address` for any row that has one, so existing data picks the code up without a re-geocode run. Used client-side as the city filter's disambiguating key when the localized state name is missing (Tokyo returns no `state` but does return `ISO3166-2-lvl4`).
- Schema migration `009` drops the now-dead Nominatim columns: `photo.geocoded_state`, `geocoded_district`, `geocoded_place`, plus the matching `photo_localized` columns. State names are derived from `geocoded_state_code` via curated subdivision JSON, district was never displayed, and the hand-assembled City+State+Country address line replaced `display_name`. Intake / daemon write paths and the city tuple key's Nominatim-state fallback all prune alongside.
- `db.linkGalleryPhoto` is idempotent (`INSERT OR IGNORE`) — re-linking a photo already in a gallery is a no-op instead of a `UNIQUE` error. Also makes `PUT /api/v1/gallery-photos/:galleryId/:photoId` properly idempotent.
- New `photo.focal_35mm_equiv` column (schema migration `010`) holds EXIF `FocalLengthIn35mmFormat` (the converter already extracted the value, but it was silently dropped at the write layer until now — no column existed). Schema-only — backfill of existing rows is an operator step. Used by the new Stats Settings 35mm-equiv category and the matching filter category when the beta toggle is on.
- `meta-v1` camelizes the env-driven `BETA_FEATURE_<NAME>=user|on|off` keys so multi-word feature names like `focalLengthEquiv` round-trip cleanly. `BETA_FEATURE_FOCAL_LENGTH_EQUIV=on` now reaches `betaFeatures.focalLengthEquiv`; the previous lower-only conversion only worked for single-word names like `regions`.
- Migration post-check error now explicitly names the FK shape ("child gallery_photo row references missing photo") and points at `bin/gallery.ts audit --orphan-photos` instead of just saying "foreign-key violations detected", so an operator hitting it doesn't have to dig through the migration log to figure out what to fix.

### Converter

- Watcher accepts `.json` files alongside `.jpg`, and reads `inbox/` recursively. Subdir convention: files at `inbox/<gallery>/...` auto-link to that gallery on intake; files at the root are processed without an auto-link (operator links later). Unknown gallery name → file is left in place with an error logged. JSON sidecars are processed via the same lookup-or-create path as `bin/photo.ts`, archived to `original/<id>.intake.json` (or `.1.json`, `.2.json`, … if prior intakes exist). End state: one rsync drop of SOOC + JSON straight into `inbox/<gallery>/` replaces the previous "send to inbox + scp to import/ + ssh trigger of put_to_galleries.sh" routine.
- Drop the `save-json` step that wrote `inbox/<id>.json` after each JPG intake. The DB is the source of truth; the sidecar JSON had no production consumer. Pre-existing sidecars from before this change get re-processed once at startup (contents == EXIF, so it's a harmless no-op write) and archived alongside the photo.
- JSON sidecar intake now triggers reverse-geocoding (when `REVERSE_GEOCODE=1`) for the created / updated photo — previously only the JPG path called Nominatim, so coords-via-sidecar photos never got geocoded.
- Watcher ignores macOS AppleDouble (`._*`) sidecars, and the file queue no longer stalls on a single failing intake (the error catch wasn't re-triggering the queue processor).
- JPG processing no longer renames the file to `inbox/<id>` mid-pipeline. The source file stays at its original inbox path (e.g. `inbox/<gallery>/foo.jpg`) until the final atomic move to `original/<id>`. A crash mid-pipeline leaves the file in place under its real camera filename, so a restart's `ignoreInitial: false` sweep re-processes it cleanly with the right `originalFilename` instead of picking up an id-shaped orphan and treating the id as the original camera name.

### Tooling

- `bin/photo.ts audit` defaults to a counts-only summary across every check (one line per check, plus the country-mismatch / state-code footer hints). Pass `--detail` to bring back the pre-0.12 wall-of-rows behavior, or any restricting flag (`--missing X`, `--orphans`, …) to surface rows for that single check. `--format ids` always emits every matching id regardless. Title / description / place are operator-optional now, so the perennial wall of "missing X" rows wasn't real signal in the steady state.
- `bin/photo.ts audit --country-mismatch` footer now distinguishes "still need geocoding" from "no Nominatim coverage" (the `geocode_no_data` flag set by intake / `photo-geocode.ts` when Nominatim returned no address). Previously rows flagged as no-data were still counted as "not yet geocoded" and pointed the operator at `./bin/photo-geocode.ts` — re-running the daemon found nothing to do and the audit kept nagging. The `noData` flag is also surfaced on the mapped `Photo.geocoded` so the audit (and any other consumer) can read it.
- `bin/photo.ts` lookup-or-create helper extracted to `server/lib/photo-intake.ts` so the converter's JSON-sidecar pipeline shares the same matching chain (exact id → originalFilename + timestamp → ambiguous fallback). No behavioral change for `photo.ts` callers.
- Top-level `audit-cities`, `cleanup-localized-cities`, `normalize-cities` consolidated under a single `cities <action>` parent: `cities audit`, `cities normalize`, `cities clean-localized`. Same behavior per action; one help-screen line instead of three.
- `bin/photo.ts cities clean-localized` lists / clears `photo_localized.ja.geocoded_city` values that contain no Japanese script (Nominatim's `?accept-language=ja` falls back to local Latin forms like `Stockholm` when OSM has no Japanese label). Sets the column to NULL but keeps the row + raw `geocoded_address` blob, so the daemon won't re-fetch and re-introduce the bad value. Dry-run by default; `--apply` to write. The read merge in `schema.ts` already skips such values automatically — this action is for storage hygiene.
- `bin/photo.ts cities normalize` rewrites `photo.geocoded_city` through `normalizeCity()` to strip admin cruft like "Stockholm Municipality" → "Stockholm". Dry-run by default; `--apply` writes. Intake (converter + daemon) applies the same normalization going forward, so the tool only needs re-running after rule changes.
- `bin/photo.ts cities audit` lists unique `(country, en_city)` pairs in the gallery and shows which languages have an override in `react-app/src/lib/translations/cities/`. Helps target the per-language overlay against actual data instead of guessing.

## [0.11.0] - 2026-05-28

### Server

- New `photo` columns (`geocoded_country_code`, `geocoded_state`, `geocoded_city`, `geocoded_district`, `geocoded_place`, `geocoded_address`, `geocode_no_data`) and a sibling `photo_localized` table for non-English language variants — schema migration `007`. English is the canonical / filter-keyed language stored on the photo row; other languages live in `photo_localized` only when actually translated. Indexes on the three drill-down levels cover the future filter / Stats Places work. Operator-set `photo.country_code` and `photo.place` stay untouched (additive — auto-populated reverse-geocode data sits alongside, doesn't replace operator-controlled values). `geocode_no_data` is a negative-result cache: when set by intake or the backfill daemon (Nominatim returned no `address`), subsequent runs skip the row instead of retrying open-water / unmapped coordinates forever. (part of #246)
- `db.upsertGeocoded(photoId, lang, fields)` driver method (sqlite3 + dummy + facade) that routes English to the photo columns and other languages to `photo_localized` via an upsert. `db.loadPhotosMissingGeocoded(lang, limit)` walks photos with coords that still need geocoding for a language, ordered by `taken` DESC (recent first, NULLs at the back) so the daemon fills in the visible / recently-shot photos earliest.
- `db.loadPhoto` / `db.loadPhotos` accept an optional `lang` parameter — when present and non-English, joins `photo_localized` and merges the localized values over the English photo columns per photo.
- New `photo.original_filename` column (schema migration `006`) records the basename the photo arrived with, backfilling existing rows to `id` so the values match pre-rename. Sets up the `(id, originalFilename, dateTimeOriginal)` lookup chain #272 needs once rename-on-import lands.
- New `db.loadPhotosByOriginalFilename(name)` driver method (sqlite3 + dummy) so the lookup chain and `bin/photo.ts search` can find photos by their human-recognized camera filename.
- New `db.renamePhoto(oldId, newId)` driver method (sqlite3 + dummy) that retargets `photo.id` and `gallery_photo.photo_id` atomically within a single transaction (FK enforcement toggled off for the rewrite, since the gallery_photo FK is RESTRICT). Powers `bin/photo-rename.ts`.
- Photo sort order tiebreaks same-second shots by `original_filename` before the random-uuid `id` — action-burst frames stay in shoot order under the new uniform id scheme, since LR's zero-padded camera counter (`_2198`, `_2200`, …) sorts lexicographically the same as numerically within a camera. The `id` remains the final tiebreaker.

### Converter

- New `converter/reverse-geocode/` module: Nominatim client with custom `User-Agent: photo-diary/<version> (<repo-url>)`, 1 RPS queue (Nominatim public usage policy), per-`(lang, coord)` file cache at `${GEOCODE_DIR}/cache/<lang>/<lat>:<lon>.json` (coords rounded to 4 decimals ≈ 11 m precision). `NOMINATIM_BASE_URL` env points at a self-hosted Nominatim if needed; `GEOCODE_DIR` defaults to `<cwd>/.geocode/`. (part of #246)
- Converter intake reverse-geocodes new photos with coords when `REVERSE_GEOCODE=1` is set in the instance's `.env`. English is always written (canonical / filter-keyed); `REVERSE_GEOCODE_EXTRA_LANGS=ja,fi` lists additional languages to fetch at intake. Each extra language is one extra 1 RPS Nominatim call per photo. Failures (network, no address) leave the geocoded fields empty with a log line. Opt-in by default — privacy trade-off (coords go to a third-party service). (part of #246)
- Converter renames every imported JPEG to a stable `<YYYY-MM-DDTHH-MM-SS>-<16-hex-uuid>.<ext>` at intake — timestamp from EXIF `DateTimeOriginal` (fallback file mtime), 64-bit UUID portion for collision-free disambiguation and brute-force resistance under `bin/photo-rename.ts --scramble` (#332). Display / thumbnail / original / sidecar JSON all share the new id; the original camera filename rides along on `photo.original_filename` for `bin/photo.ts` lookup. Counter-rollover collisions stop overwriting each other. (closes #272)
- Converter dedup at intake reuses the existing row's id when both `originalFilename` and EXIF `DateTimeOriginal` match — covering Lightroom re-exports of the same shot (files overwrite in place, EXIF-derived columns refresh) and JSON-first stubs that carry the capture timestamp (enrichment lands before the SOOC, merges on intake). Opinion columns (title, country, place, author, description) are preserved — `photoMapToRow` only touches columns present in the input. Without a timestamp match the converter never merges: two same-named files could be unrelated photos (counter rollover, multi-camera), and originalFilename alone isn't proof of identity.
- Converter now inserts a minimal photo row into the DB at JPEG intake — id, originalFilename, EXIF-derived `taken`/camera/lens/exposure, file dimensions — so `bin/photo.ts <enriched.json>` becomes pure update rather than create-or-update. Opinion fields (title, country, place, author, …) stay empty for the operator's enrichment JSON. Skip-if-exists so re-imports don't clobber prior enrichment. (closes #223)

### Frontend

- Stats Location card splits the geotagged count into two click-to-filter chips when the gallery has a mix — `N geotagged` and `M not geotagged` chips apply a `general / geotagged / yes|no` filter to the whole Stats view (same toggle behavior as the existing Country / Camera tables). Uniform cases collapse to a single line (`All N photos geotagged` / `No photos geotagged (of N)`); no filter affordance when there's nothing to filter on. Backed by a new `geotagged` case in `PhotoModel.matches`. (closes #336)

### Tooling

- New `bin/photo-geocode.ts` operator script: backfill daemon for photos missing reverse-geocoded data. Walks the DB recent-first by capture timestamp (visible photos filled in earliest) and writes via the same `db.upsertGeocoded` path the converter uses at intake. Defaults to a dry-run report; pass `--apply` to actually fetch and write. `--langs en,ja` overrides the default set (`en` + `REVERSE_GEOCODE_EXTRA_LANGS` from `.env`); `--limit N` chunks the backfill; `--force` runs even when `REVERSE_GEOCODE` isn't set (one-off backfills on an instance that keeps intake-time geocoding off); `--yes` skips the confirmation prompt. A PID lock at `${GEOCODE_DIR}/lock` (`O_EXCL` + stale-detection via `process.kill(pid, 0)`) keeps two daemon invocations from racing the same row. (part of #246)
- `bin/photo.ts audit --country-mismatch`: surfaces photos where the operator-set `country_code` and Nominatim's `geocoded_country_code` disagree — operator-vs-geocoded drift the operator should decide on (the operator value wins by default; geocoded is informational). Photos with coords still missing geocoded data are reported as a separate count, not mixed into the mismatch list, with a pointer to `bin/photo-geocode.ts`. The check runs alongside the existing missing / orphan / duplicate checks when no filter is given. `--format ids` emits one id per line, suitable for piping into a batch country-fix script. (closes #246, closes #346)
- `bin/photo.ts audit` subcommand: surfaces rows with missing data (`--missing taken|coords|place|country|author|title|description`), orphan gallery links (`--orphans`), or shared `originalFilename` (`--duplicates`); no flag runs every check. `--format ids` emits one id per line for piping into batch fixers (`xargs -I{} ./bin/photo.ts {} --place "..."` etc.). New `db.loadOrphanPhotoIds()` driver method (sqlite3 + dummy + facade) powers the orphan check. (part of #337)
- `bin/gallery.ts audit`, `bin/user.ts audit`, `bin/access.ts audit`, `bin/meta.ts audit`: data-completeness checks for the rest of the operator-script surface. Gallery: `--missing title|description|icon|epoch`, `--empty`, `--orphan-photos`, `--orphan-galleries` (gallery_photo rows whose referenced photo or gallery is gone — directly surfaces the FK violations the migrate post-check otherwise blames the wrong migration for). User: `--no-access` (users with no user_gallery rows), `--no-admin` (warns if no user has ACCESS_ADMIN on `:all`). Access: `--orphan-users`, `--orphan-galleries`. Meta: `--missing` (known keys with empty values), `--unknown` (keys outside the schema-seeded set). All scripts accept `--format ids` for pipe-friendly output. Backed by new `db.loadOrphanGalleryPhotoLinks`, `loadEmptyGalleryIds`, and `loadOrphanUserGalleryRows` driver methods. (closes #337)
- New `bin/photo-rename.ts` operator script: `--migrate` (default) renames legacy-IDed rows (and their `display/` / `thumbnail/` / `original/` files) to the `<YYYY-MM-DDTHH-MM-SS>-<16-hex>.<ext>` scheme from #272 — idempotent, safe to re-run. `--scramble` re-rolls the UUID portion of every row's id (URL-leak mitigation; old permalinks 404). Defaults to a dry-run preview; pass `--apply` to actually rename. `--yes` skips the confirmation. File renames execute first, DB updates after — on DB failure the file moves are rolled back. Inbox sidecars are intentionally left as-is — the system never looks at them by filename, and operators routinely keep custom-named JSONs in inbox/ as audit-trail artifacts. (closes #332)
- `bin/instance.ts` upgrade-mode output reorganizes around the recommended path: a "Next — cycle pm2 …" heading with the command block, a single-line "Note:" caveat (down from four), a horizontal rule, then a "Rollback — ONLY if the steps above didn't work" block. New `--quiet` / `-q` flag suppresses informational output (errors and warnings still surface) for scripted re-runs; missing-key warnings now route to stderr where they belong. (closes #284)
- New `bin/meta.ts` operator script (`list` / `get` / `set [--force]`) paralleling `bin/{user,gallery,photo,access}.ts` so the `meta` table can be read and written without `curl` against `/api/v1/meta` or raw SQL; unknown keys rejected by default, `schema_version` hard-blocked, per-instance `bin/meta.ts` symlink wired up via `bin/instance.ts`. (closes #269)
- `bin/photo.ts` restructured into yargs subcommands: the previous bare-positional behavior becomes the default `$0 <files..>` command, and a new `search <originalFilename>` subcommand lists photos sharing a camera filename (collision triage). The default command grows a lookup chain (`id` → `(originalFilename, taken.instant.timestamp)` → ambiguous-error on rows-exist-but-no-timestamp-match → create on no candidates) so enrichment JSONs with the SOOC filename still find rows renamed by #272 while never silently merging onto the wrong photo across a camera-counter rollover. `bin/photo.ts` also defaults `originalFilename = id` on new-row creation so existing `{ id, taken, ... }` operator JSONs work as-is. (part of #272)
- Drive-by fix in the sqlite3 driver's `metaMapToRow`, which produced empty SET clauses on `db.updateMeta` until the new `bin/meta.ts` exercised that path.
- Pin yargs to `.locale("en")` across all operator scripts (`bin/instance.ts` + `server/bin/{meta,user,gallery,photo,access}.ts`) so a non-English shell locale (`LANG=ja_JP.UTF-8` etc.) no longer half-translates `--help` against fully-English status / error text.

## [0.10.0] - 2026-05-26

### Frontend

- Merge the standalone Day view into Month — `/g/<gallery>/<year>/<month>/<day>` now scrolls the highlighted day into view within Month rather than rendering a dedicated per-day page (shared/bookmarked day URLs still work).
- Photo view becomes a modal overlay on top of its parent Month — closing returns to Month exactly as the user left it (scroll position, filter UI state) without remount. (part of #276)
- Photo modal metadata moves to a toggleable corner panel so the photo fills the modal's full vertical space; date/time stays persistently visible in the toolbar center. (closes #306)
- Photo view gains controlled zoom — mouse-wheel and `+` / `=` / `-` / `0` keys to zoom (clamped 1×–8×), drag to pan when zoomed past fit; swipe-nav is suppressed while zoomed. (closes #277)
- Gallery Title bar carries a clickable breadcrumb path (`🏠 › Gallery › 2024 › March › #1234`); the Navigation bar below reorganizes into left/right control groups. (closes #275)
- Stats inline map collapses into a Location card in the General topic that opens the full map in a modal on demand; the inline 800px-tall map is gone, Leaflet stays lazy-loaded until the modal is opened, and the page reserves the scrollbar gutter so the modal lock no longer reflows underlying content. (part of #278)
- Year and Month footer maps replaced with a map button in the Title bar's breadcrumb row that opens the same modal scoped to the current year or month; the inline footer map (and the per-view Footer wrapper) is gone. (closes #313)
- Title bar's Gallery/Statistics dropdown becomes a two-pill segmented control so the alternate view is a one-click affordance — same visual language as the Stats expanded-table modal's Top / By value toggle. Switching back to Gallery after a Statistics detour now also returns to the same year/month/day (or photo) the user left from, instead of dropping at the gallery root. (closes #316)
- Navigation row gains an Up button on the left for one-tap scope climbing (Photo → Month, Month → Year, Year → galleries list); the breadcrumb is the source of truth for the path but doesn't stick to the viewport, so the new button stays in reach on long pages. (closes #319)
- Title-row map button now also appears on the Statistics page (matches Year/Month/Photo); the Stats Location card stays in place for the geotagged-count summary and as the home for upcoming reverse-geocoded place fields. (closes #320)
- Photo modal swipe becomes a touch-tracking 3-slide carousel via framer-motion — the previous and next photos peek from the edges as the user drags horizontally, and the same slide animation runs on prev / next keyboard arrows and prev / next button clicks. Swipe down past 20 % of viewport (or with sufficient velocity) closes the modal. First / Last (Home / End) jumps skip the animation by design. As a prerequisite, all in-app navigation between sibling photos / months / years (and the Title-bar context switcher) moves from `setRedirect → <Navigate>` (which unmounted the modal between transitions) to `useNavigate()` (URL changes in place, the modal stays mounted) — keyboard arrow nav and prev/next button clicks no longer flash the underlying view. (closes #175)
- Month view's per-day boundaries are sharper without changing the underlying dense wrap-flex layout: the day chip widens (25 → 50 px), gains a bolder day number, and grows a thin left accent column so the day boundary reads even when several days share a row. The day-highlight from #274 changes from a soft per-photo tint band to a stronger tint with continuous top + bottom inset rules — the highlighted day reads as a designed band rather than a wash, with no per-day container needed. (closes #290)
- Server-side logout: clicking *Log out* now revokes the session on the server. Login issues a short-lived (15 min) access JWT plus a long-lived (90 day, sliding window) opaque refresh token tracked in a new `session` table; `POST /api/v1/tokens/refresh` rotates the refresh token and mints a new access token; `DELETE /api/v1/tokens` with the refresh token in the body deletes the session row. The SPA's openapi-fetch client gains a refresh-on-401 middleware that tries one refresh before falling through to the global session-expired login modal, with concurrent 401s coalesced so a rotating refresh token isn't consumed twice. `bin/user.ts passwd` (without `--keep-secret`) and the self-service password change endpoint both cascade-delete the user's sessions so the secret rotation actually kicks every device out. (closes #256)
- Stats `TableModal` and `SummaryModal` now lock body scroll while open so the underlying stats grid no longer drifts behind the modal — matches the Photo modal and the new MapModal from #278.
- Unified the modal scroll-lock into a `useBodyScrollLock` hook (Photo / Stats Map / Stats Table / Stats Summary): locks `body.overflow` and pads `body.padding-right` by the measured scrollbar width so the layout doesn't reflow and the backdrop covers the full viewport including the scrollbar-gutter area.
- Stats category tables cap at 10 rows inline (top 10 by count) with the full distribution one click away in a floating modal — click the title or the trailing "+ N more…" row to open it.
- Stats inline tables always sort by count desc so every category reads as a "top N"; the natural order is still available in the expanded modal.
- Stats expanded-table modal gains a `Top` / `By value` sort toggle on every data category, defaulting to `Top` to match the inline view.
- Stats Summary category gains an expand modal with Period / Peaks / Variety / Most-common sections and tie-aware leader rendering for near-flat distributions.
- Stats summary KPIs (photos / average / years / months / days) move to a card-based grid — bordered tiles with icon, uppercase label, and prominent numeric value.
- Stats topic title bar (vertical `General` / `Time` / `Gear` / `Exposure` labels) now extends to the full topic height on Firefox via CSS Grid (was clipped under flex).
- Ship seven new built-in themes (`dark`, `amoled`, `forest`, `silver`, `showcase`, `teal`, `paper`) and convert `bw` from a monochrome-filter theme into a true high-contrast light theme; picked via `DEFAULT_THEME` in `.env` or the per-gallery `theme` column.
- Title bar gains keyboard shortcuts: `m` toggles the map modal, `g` jumps to Gallery, `s` jumps to Stats — the `g` path honors the remembered last-gallery URL. Shortcuts skip when an input / select / textarea is focused so the gallery dropdown's native letter-search keeps working. (closes #327)

## [0.9.1] - 2026-05-23

### Fixed

- Logging out via the profile-icon `UserMenu` no longer leaves the previous identity's access-derived state on screen (gallery list, map visibility, per-photo coordinates). The `queryClient.invalidateQueries` calls #244 added to the original `Logout.tsx` got lost when #182 deleted that file and inlined the logout flow into `UserMenu.handleLogout`; restored.

## [0.9.0] - 2026-05-23

### Server

- Collapse "no view permission" and "gallery doesn't exist" into the same response on `GET /api/v1/galleries/:id` (`200 { id, hideMap: false }`) and `GET /api/v1/gallery-photos/:galleryId` (`200 []`). The single-photo endpoint similarly returns `404` for both cases (was `403` for no-access, `404` for no-such-photo). Without this, an unauthenticated walk of gallery IDs could enumerate which ones exist by reading the `403` / `404` distinction.
- JWTs now expire after `SESSION_LENGTH_MS` (90 days, bumped from the 7-day constant that was defined but unused). `setExpirationTime` is wired into the sign step, and the verify path distinguishes `JWTExpired` (jose) from other verification failures so the wire response is the new typed `TokenExpiredError` instead of the generic `InvalidTokenError`. (closes #207)
- `PUT /api/v1/users/self/password` lets an authenticated user change their own password without admin help. Body: `{ currentPassword, newPassword }`; verifies the current password via bcrypt, hashes the new one, rotates the user's `secret` (invalidating every other outstanding JWT for the user — same security model as `bin/user.ts passwd`), and returns a freshly-minted JWT so the caller's current session stays alive. Guests get 403; wrong current password gets 422 (body content, not a session problem — keeps the SPA's global 401 handler from kicking the user out of their valid session). New `ValidationError(422)` added to the typed error hierarchy. (part of #182)

### Frontend

- Navigating to a gallery the requester can't see (private gallery, non-existent ID, or a revoked session) no longer hangs on a persistent "Loading" spinner — the SPA renders the empty-gallery view directly without firing the photos API call. The Title bar's gallery dropdown gains an italicised placeholder option for the unavailable id (matching the URL) so the selection is honest, and renders even when only one real gallery is accessible so the user has a way to switch into it.
- Login / logout now invalidate the access-derived TanStack Query caches (`["galleries"]`, `["gallery-photos"]`) so the gallery list, map visibility, and any other per-user data refreshes immediately — previously the SPA would keep showing the prior identity's view until a manual reload. Logout's bearer-token cleanup also runs before the React re-render now (not after), so the queries fired by the user change don't send the just-revoked token. Drive-by: `localStorage.clear()` in the auth paths is narrowed to just the `user` key so the `lang` preference (and any other unrelated storage) survives auth state changes. (closes #244)
- Add a responsive toast-notification surface (`<Notifications />` mounted at the app root, backed by a `useNotificationsStore` Zustand store with per-type defaults, click-to-dismiss, and auto-dismiss timeouts). Login uses it to surface "invalid username or password" for 401s and the rate-limit message for 429s — previously failures were silently swallowed via a `TODO: notify user` comment. The toast strip spans edge-to-edge on phones and tucks into the top-right of wider viewports. (closes #248)
- Move the login form out of the top menu and into a floating modal. A global onResponse handler in the openapi-fetch client catches any 401 with an Authorization header attached and opens the modal — same UX whether the bearer expired (now possible after the JWT expiration change), the operator rotated the user's secret, or the token was otherwise invalidated mid-session. A "session expired" toast accompanies the modal so the user understands why they're being asked to log in again. The URL is preserved across the re-login so they land back where they were; if the new session has narrower access, the empty-gallery view from the previous PRs takes over. (closes #207)
- Replace the inline login/logout buttons in the top menu with a profile icon (`<UserMenu>`). Outlined `BsPerson` when not logged in (clicking opens the login modal); filled `BsPersonFill` when logged in (clicking opens a dropdown with the username, "Change password", and "Log out"). The "Change password" entry opens a new floating `<ChangePasswordModal>` mirroring the login modal's shape — three fields (current / new / confirm), inline error pill on failure, success toast on completion. The new JWT returned by the backend is swapped into local state so the user stays logged in across the rotation. (closes #182)
- Global 401 handler closes the change-password modal before opening the login modal so a session expiry mid-change-password no longer stacks two backdrops. The hand-rolled JWT-payload decode in `Login.tsx` (`JSON.parse(TextDecoder.decode(jose.base64url.decode(...)))`) is replaced with a direct `jose.decodeJwt(rawToken)` call — same effect, matches the codebase's `jose` usage everywhere else, retires the `TODO: sign/verify` comment.

## [0.8.0] - 2026-05-22

### Server

- Replace string-constant error throws with a typed `AppError` class hierarchy (`AccessError`, `NotFoundError`, `LoginError`, `InvalidTokenError`, `NotImplementedError`, `UnavailableError`) in `server/lib/errors.ts`. Each subclass carries its HTTP status; the error-handler middleware reads `.status` and echoes `.message` as the JSON response. The legacy `CONST.ERROR_*` string constants and the dual-path switch in error-handler.ts are now retired (no remaining throw sites referenced them). Wire-shape unchanged for every existing endpoint. (closes #219)
- Migrate the server from Express to Fastify (host framework swap). Routes are native Fastify plugins; auth/error/404 are Fastify hooks; helmet, compression, and static-file serving move to `@fastify/*` plugins; morgan is replaced by pino with pino-pretty in dev. Wire shape is unchanged — same URLs, same response bodies, same status codes — but per-request log lines are now structured (still carrying `userId` / `ip` / `responseTime`). (part of #167)
- Adopt TypeBox as the schema-and-types source for each route — every `:param` is now validated against a JSON Schema at the framework boundary, and route handlers infer their `request.params` / `request.body` types from the same definition. The login POST gains a body schema (`{ id?, password? }`); malformed structural bodies now reject with 400 before the handler runs (previously a non-object body fell through to 401 LoginError). (part of #167)
- Generate the OpenAPI document from the route schemas via `@fastify/swagger` and expose it through Swagger UI at `/api/v1/docs` (always on in dev; gated by `ENABLE_DOCS=true` in any other environment). The spec is also dumped to a committed `server/openapi.json` via the new `npm run docs:dump` so the react-app's generated client (PR D of #167) can codegen against a stable artifact. (part of #167)
- Drop the trailing slash from `GET /api/v1/gallery-photos/:galleryId/`. Inherited from the original Express controller; `ignoreTrailingSlash` keeps both forms working, but the OpenAPI spec is cleaner without it. (part of #167)
- Declare response schemas on the routes the SPA consumes, annotate the rest with `security: [{ bearer: [] }]` so Swagger UI surfaces which routes need auth, and add a `RateLimitError` (HTTP 429) to the typed-error hierarchy. Also fixes a latent bug where the central `errorHandler` wasn't actually being called — `setErrorHandler` was registered *after* the controller plugins, so child scopes inherited Fastify's default `{statusCode, error, message}` body instead of the project's `{ error }` shape. Restored by moving the registration before the plugin registrations; AppError responses now match what the source code claims they do. (part of #167)
- Upgrade typebox: `@sinclair/typebox@0.34` → `typebox@1.x` (the renamed successor package) and `@fastify/type-provider-typebox@5.2` → `^6.1`. Same API surface, so route-schema definitions are unchanged; only the import specifier (`from "typebox"` instead of `from "@sinclair/typebox"`) differs. Generated OpenAPI emits properties in a slightly different field order — `additionalProperties` now follows `properties` instead of preceding it — semantically identical. Drive-by fix: `errorHandler` now honors Fastify-built errors' own `statusCode` (validation, parse, framework 4xx) instead of overriding everything to 500 — a regression introduced when the handler registration was moved earlier in the previous server PR. (closes #238)

### Frontend

- Replace the hand-rolled `fetch` wrapper and per-resource service wrappers with a typed `openapi-fetch` client. The TypeScript types are generated by `openapi-typescript` from the committed `server/openapi.json` via `npm run api:codegen`, and a CI step verifies the committed `react-app/src/lib/api-schema.ts` matches the spec so the client can't silently drift from the server contract. (closes #167)
- Adopt TanStack Query for server-state management in `Gallery/index.tsx`. The four `useEffect` + `useState` pairs that fetched meta / galleries / photos / unique-values are replaced by three `useQuery` hooks plus two `useMemo`s for derived state; the stale-gallery reset that called `setX(undefined)` inline during render is gone (TanStack Query keys handle it). Main bundle 436 → 470 kB raw / 138 → 148 kB gzipped (~10 kB gz for the query runtime). (part of #181)
- Adopt Zustand for cross-cutting client state — four small stores (`user`, `lang`, `filters`, `scroll`) replace the prop-drilled state in `App.tsx` and `Gallery/index.tsx`. The i18n bridging (loading per-language country dictionaries, persisting `lang` to localStorage) now lives inside the lang store; the user-rehydration logic lives in the user store; the scroll-position memo lives in the scroll store. `App.tsx` shrinks to routing + bootstrap. (closes #181)
- Code-split the `Stats` and `Photo` subtrees out of the main bundle via `React.lazy`. Stats pulls in the aggregate-charts logic; Photo pulls in `react-leaflet` for the per-photo map. Calendar-only browsing no longer downloads either. Main-bundle size 859 kB → 642 kB raw (276 kB → 204 kB gzipped, a 26% reduction). Suspense fallback lives at the Gallery component's root. (closes #162)
- Bundle audit + `MapContainer` extracted into its own lazy chunk via a `MapContainer.lazy.tsx` wrapper, so leaflet + react-leaflet + markercluster (~60 kB gzipped) are no longer in the main bundle (were previously eagerly imported by Year/Month/Day calendar footers). Each consumer has a Suspense with a fixed-height placeholder so the page doesn't reflow when the map chunk arrives. Main bundle now 444 kB raw / 143 kB gzipped — under vite's 500 kB warning threshold. `react-app/README.md` gains a "Bundle shape" section documenting the chunk layout and the CSS approach (Emotion + a small global `App.css`). `ANALYZE=1 npm run build` writes a `rollup-plugin-visualizer` treemap to `build/bundle-stats.html` for future audits. (closes #221)
- i18n architecture pass: rename `_plural` keys to the `_one` / `_other` CLDR suffixes that i18next v4 actually resolves (English was rendering `"2 year"` / `"3 photo"` because the plural variants were unreachable), add `fallbackLng: "en"`, and dynamic-import the per-language `i18n-iso-countries` dictionaries so each ships as its own ~2 kB gz chunk (main 444 → 429 kB raw, 143 → 136 kB gzipped). Also fixes a latent `i18n.on("languageChanged", …)` listener leak in `App.tsx`. (closes #220)

## [0.7.4] - 2026-05-22

### Fixed

- OpenStreetMap tile fetches were blocked with 403 (`osm.wiki/Blocked`) after 0.7.2 added helmet — its default `Referrer-Policy: no-referrer` stripped the `Referer` header on every outbound request, which OSM's volunteer-run tile servers reject as bot traffic. Overridden to `strict-origin-when-cross-origin` (modern browser default) so the browser sends just the origin on cross-origin requests, satisfying OSM without leaking the full URL.

## [0.7.3] - 2026-05-22

### Fixed

- Login rate-limit now skips successful requests — only failed login attempts count toward the per-IP limit, so a typo'ing operator who then gets it right isn't throttled (only sustained guessing is). The per-IP keying still needs nginx to forward `X-Forwarded-For` for it to actually distinguish clients (already in the README's recommended nginx block).

### Server

- Request logger now prepends a local-time timestamp (`[YYYY-MM-DD HH:MM:SS.mmm]`, matching lib/logger.ts so request lines interleave cleanly with the rest of the log) and includes the client IP (`:remote-addr`, resolved through `req.ip` so trust-proxy unwrapping applies) — also makes it visible which address the per-IP rate-limiter is keying off; an operator seeing `127.0.0.1` on every line knows the nginx vhost is missing `proxy_set_header X-Forwarded-For …`.

## [0.7.2] - 2026-05-22

### Fixed

- Apply the `hide_map` cascade on `GET /api/v1/galleries/:id` and `/api/v1/photos` (`/`, `/:id`); previously only `/gallery-photos/...` masked the embedded photos' coordinates, so `hide_map=1` leaked coords through the other two routes. (closes #201)
- Stop logging credentials, JWT secrets, and tokens in debug-level statements (`tokens-v1.ts`, `models/token.ts`); only the user ID is logged now. Prevents plaintext password leaks into pm2 logs whenever `DEBUG=true` is flipped to triage a login issue. (closes #202)

### Server

- Add `helmet` for baseline security headers (HSTS, X-Content-Type-Options: nosniff, Referrer-Policy: no-referrer, X-Frame-Options, Permissions-Policy, etc.); CSP intentionally left off pending a bundle audit. (closes #204)
- Rate-limit `POST /api/v1/tokens` (login) to 10 attempts per IP per 15 minutes via `express-rate-limit`; trust-proxy set to 1 so the limit keys off the real client IP behind nginx. (closes #203)
- Drop the open `cors()` middleware — none of the documented deploy patterns need cross-origin API access, and bearer-token auth already neutralised most CSRF concerns. If a future setup needs it, add a `CORS_ORIGINS` env knob then. (closes #205)
- Tighten the token-secret reload interval from 60s to 5s, so a `bin/user.ts passwd` rotation (which kills sessions) takes effect quickly. (closes #206)

### Operator scripts

- `bin/user.ts passwd <id> [password]` now prompts for the password with no echo when the positional is omitted — avoids leaking the password into shell history and `ps`. Positional path stays for scripting. (closes #200)
- `bin/instance.ts` infers the instance from cwd when invoked inside an existing instance dir (recognized by the `.env` + `code`-symlink pair), reading the logical name from `.env`'s `INSTANCE_NAME` (the pm2 process label) and falling back to the dir's basename when missing — so the pm2 commands in the upgrade output reflect what pm2 actually labels the process. Migrated the script's argv parsing to yargs (matching the other operator scripts) for consistent `--help`, validation, and unknown-flag rejection. (closes #198)
- Upgrade flow now recommends `pm2 delete && start-prod.sh` instead of `pm2 restart` — restart preserves cached script paths and package.json version, so the previous instruction silently kept the old code running after a symlink flip. README and `bin/instance.ts` Next-steps output both updated. (closes #199)

## [0.7.1] - 2026-05-21

### Fixed

- Restore the per-workspace `version` field that 0.7.0 had removed (pm2 reads version from the script's own package.json, not the monorepo root, so `pm2 list` showed no version after the 0.7.0 upgrade); root stays canonical, with a new `npm run version:sync` script propagating it to the workspaces.

## [0.7.0] - 2026-05-21

### Features

- Privacy toggle for the map and photo coordinates. Set via the `user_gallery` table's new `hide_map` column — the four-cell cascade picks the most specific row with a non-null value: `(user, gallery)` > `(user, ':all')` > `(':guest', gallery)` > `(':guest', ':all')`. Both layers fire: the server strips `coord_lat`/`coord_lon`/`coord_alt` from the photo payload when hidden (so there's no data to leak), and the gallery payload gains a `hideMap` boolean that the frontend uses to skip rendering the map widget. Schema migration 003 adds the column; existing deploys pick it up automatically on next server start. To hide for unauthenticated visitors only: `UPDATE user_gallery SET hide_map = 1 WHERE user_id = ':guest' AND gallery_id = ':all'`. (closes #159)

### Cross-package

- Rename and relocate the operator scripts. They lose the misleading `add-` prefix (they were upserts, never just creates) and gain a more accurate bare-noun naming: `add-photo.ts` → `photo.ts`, `add-gallery.ts` → `gallery.ts`, `add-user.ts` → `user.ts`, `init-instance.ts` → `instance.ts`. `instance.ts` (no project deps — pure Node) moves to `bin/instance.ts` at the repo root, where it's invoked directly with the absolute path of the version you want for bootstrap / upgrade (`/opt/photo-diary/<version>/bin/instance.ts <name>`). The other three (`photo`, `gallery`, `user`) stay in `server/bin/` since they import the server's DB / logger / etc. The `instance` script populates a per-instance `<instance>/bin/{photo,gallery,user}.ts` directory of symlinks on init / doctor / upgrade, each pointing at `<instance>/code/server/bin/<name>.ts`, so the day-to-day commands inside an instance dir become `./bin/photo.ts …` instead of `./code/server/bin/add-photo.ts …`. The `.ts` extension is kept on the symlinks so editors recognize them as TS source via realpath; a small root-level `tsconfig.json` (extends `server/tsconfig.json`) covers `bin/instance.ts` itself, and the root `package.json` gains `"type": "module"` so NodeNext treats it as ESM. Docs updated throughout.
- Switch to npm workspaces. New top-level `package.json` lists `server`, `converter`, and `react-app` as workspaces and exposes `npm run setup` (install + build) and `npm run build` (build react-app and copy into `server/build/`) at the repo root. Replaces the previous per-package install ritual and the `server/build:ui` script. Single root `package-lock.json` replaces the three per-package lockfiles. CI workflow updated to install once at the root and run lint/typecheck/test per workspace.
- Add `server/bin/init-instance.ts` for bootstrapping and upgrading multi-instance deploys: creates the directory tree, generates `.env` with a fresh random `SECRET`, creates a `code` symlink in the instance dir pointing at the running version's code root. Re-runs are idempotent — same code root acts as a doctor and reports missing `.env` keys (`--fix` appends defaults), different code root acts as an upgrade and backs up the DB to `db.sqlite3.pre-<new-version>` before flipping the symlink. Same script handles every lifecycle event for an instance.
- **Breaking (deployment):** drop the `PHOTO_ROOT_DIR` and `DB_OPTS` env vars. The photo repository now lives at the fixed path `<instance-dir>/photos/` and the SQLite DB at `<instance-dir>/db.sqlite3` — both relative to the server's / converter's working directory (the instance directory when launched via `start-prod.sh`). Existing deploys: rename `<instance>.sqlite3` → `db.sqlite3` in each instance dir; symlink `<instance>/photos` (or the whole instance dir) if the photos live elsewhere, e.g. `ln -s /mnt/data/dailybw /var/photo-diary/dailybw/photos`. Remove the two now-inert lines from each instance's `.env`.
- Add `server/bin/start-prod.sh` and `converter/bin/start-prod.sh` wrappers: each sources `.env` from the current working directory and derives the pm2 process name from `INSTANCE_NAME` (`<name>` and `<name>-converter`). Symlink-resilient — invoke via the instance dir's `code/server/bin/start-prod.sh` and they still locate their own code root correctly. The `prod` npm script in both packages now invokes the wrapper. Single-instance use stays the same — without an `INSTANCE_NAME`, the pm2 names fall back to `photo-diary-server` / `photo-diary-converter`. `start-dev.sh` siblings give the same instance-dir layout for foreground `tsx watch` dev runs.
- Document the multi-instance deploy pattern in the top-level README: versioned code under `/opt/photo-diary/<version>/`, host prep via `tar --strip-components=1` from the GitHub source tarball, per-instance directories under `/var/photo-diary/<name>/` with their own `.env`, `code` symlink, photos, and SQLite DB, nginx vhost per instance, atomic upgrade via the `init-instance` script.
- Expand the README's nginx section with a TLS vhost (certbot, proxy headers, immutable cache on photo locations, `client_max_body_size` for admin uploads) and a worked example of per-gallery vhost mapping via the `gallery.hostname` regex. (closes #179)
- Fix `bin/gallery.ts` so `--hostname` actually persists — the flag was declared but silently dropped on create/update before this.

### Server

- Replace the `uuid` dep with the built-in `crypto.randomUUID()`
- Send `X-Robots-Tag: noindex, noai, noimageai` on every response, including served photo files
- Add a DB migration runner that uses `meta.schema_version` as the cursor; runs at server startup against the better-sqlite3 driver. Bootstraps fresh DBs from `db/sqlite3/migrations/001_baseline.sql`, then advances to v2 via `002_fix_gallery_photo_fk.sql` which rebuilds `gallery_photo` with the correct singular FK references (the long-standing `photos`/`galleries` typo). Drops the obsolete `schema/sqlite3.ddl`, `schema/migrate/sqlite3_from_0.ddl`, and `migrate_legacy_to_sqlite3.sh`.
- Resolve the bundled-frontend static directory from `import.meta.dirname` (with `STATIC_DIR` override) so the server can be started from any working directory — needed for the multi-instance deploy where the code lives at a shared path and each instance has its own CWD.
- Rename the `acl` table to `user_gallery` and its `level` column to `access_level` (migration 004) — the original names became misleading once the table grew non-access columns like `hide_map`. (closes #185)
- Add `server/bin/access.ts` (`list` / `level` / `unset` / `hide-map` subcommands) for managing `user_gallery` rows without direct SQL; also fixes `loadUserAccessControl` to filter out `access_level=NULL` rows so privacy-only rows don't break access fall-through to `:all`. (closes #186)
- Switch both the access and `hide_map` cascades to user-first ordering — a user's row at any gallery level (specific, `:public`, or `:all`) beats every `:guest` row, then `:guest` is walked in the same order; authorizer now uses a new `db.resolveAccessLevel` SQL helper mirroring `resolveHideMap`. (closes #189)
- Restructure `bin/user.ts` as `list` / `passwd <id> <password> [--keep-secret]` / `delete <id> [--yes]` subcommands (matching `access.ts`); `list` is now a table with an admin flag, and `delete` cascades the user's `user_gallery` rows. (closes #161)
- `bin/gallery.ts` now takes the gallery ID as a required positional (`gallery.ts <id> [options]`) instead of `--id <id>`, so the required arg shows in the usage line.

### Frontend

- Replace `mathjs` with inline native `mean`/`stddev` helpers in `stats.tsx`; production bundle drops ~40% (1.5 MB → 876 kB raw, 460 kB → 282 kB gzipped)
- Drop `react-helmet-async` in favor of React 19's native `<title>`/`<meta>` hoisting (6 call sites)
- Enumerate AI-training bots explicitly in `robots.txt` (GPTBot, Google-Extended, ClaudeBot, PerplexityBot, CCBot, etc.) for crawlers that ignore the `User-agent: *` wildcard
- Drop the six `VITE_*` build-time env vars; defaults live in `lib/config.ts` and `Gallery/index.tsx` applies runtime overrides from `/api/v1/meta` (`defaultGallery`, `defaultTheme`, `initialGalleryView`, `firstWeekday`) on top of the existing `cdn` → `PHOTO_ROOT_URL` path, so one frontend build serves any instance
  - **Breaking (deployment):** per-instance overrides move from `react-app/.env` to the **server's** `.env`. Rename `VITE_DEFAULT_GALLERY` → `DEFAULT_GALLERY`, `VITE_THEME` → `DEFAULT_THEME`, `VITE_INITIAL_GALLERY_VIEW` → `INITIAL_GALLERY_VIEW`, `VITE_FIRST_WEEKDAY` → `FIRST_WEEKDAY` in each deployed instance's `server/.env`. `VITE_PHOTO_ROOT_URL` should already be using the `instance_cdn` meta row. `VITE_DEFAULT_LANGUAGE` doesn't map — change the literal in `lib/config.ts` if you need a different fallback; i18next initializes before meta loads.

## [0.6.0] - 2026-05-19

### Features

- Add map to statistics page
- Cluster closely grouped markers on the map

### Server

- Replace jsonwebtoken with jose to unblock Node 26
- Upgrade test infrastructure (jest 29, supertest 7, nodemon 3)
- Upgrade runtime dependencies (bcrypt 6, dotenv 17, uuid 11, cross-env 10, etc.)
- Upgrade to Express 5
- Upgrade ESLint to v9 with flat config
- Migrate to ESM (vitest replaces jest, drops cross-env and nodemon)
- Swap sqlite3 for better-sqlite3 (sync API, simpler driver code)
  - **Heads-up (long-lived DBs):** better-sqlite3 enables `PRAGMA foreign_keys = ON` by default, whereas the old `sqlite3` driver left it off. If your prod DB was bootstrapped from the legacy schema, the `gallery_photo` foreign keys point at `photos(id)` / `galleries(id)` (plural) instead of the actual `photo` / `gallery` tables, and every mutation now fails with `no such table: main.galleries`. Fix by rebuilding the table on the prod DB with corrected references (back up first): `CREATE TABLE gallery_photo_new (gallery_id TEXT, photo_id TEXT, PRIMARY KEY(photo_id, gallery_id), FOREIGN KEY(photo_id) REFERENCES photo(id), FOREIGN KEY(gallery_id) REFERENCES gallery(id)); INSERT INTO gallery_photo_new SELECT * FROM gallery_photo; DROP TABLE gallery_photo; ALTER TABLE gallery_photo_new RENAME TO gallery_photo;` — wrap in `PRAGMA foreign_keys=OFF; BEGIN; … COMMIT; PRAGMA foreign_key_check; PRAGMA foreign_keys=ON;`.
- Migrate to TypeScript (strict mode, tsx runtime)
- Type SQLite row shapes per table in the db layer; drop the `Record<string, any>` escape hatches
- Tighten `tsconfig.json`: drop `allowJs`/`checkJs` now that no `.js` source remains
- Quieten dotenv 17 "tip" output in tests via `DOTENV_CONFIG_QUIET=true`; keep production on side-effect `import "dotenv/config"` so `.env` loads during import resolution
- Make `bin/add-user.ts`, `bin/add-gallery.ts`, `bin/add-photo.ts` directly runnable via a `#!/usr/bin/env -S npx tsx` shebang (no more `npx tsx bin/…` prefix needed from `server/`)

### Converter

- Upgrade dependencies (jest 29, nodemon 3, dotenv 17, etc.)
- Upgrade ESLint to v9 with flat config
- Migrate to ESM + TypeScript (chokidar 4, image-size 2)
- Replace `gm` with `sharp`; image processing is ~20× faster on real-size photos
  - **Breaking (deployment):** the converter no longer requires the ImageMagick (or GraphicsMagick) CLI on the host — sharp ships its own libvips bindings via npm. You can `apt-get remove imagemagick` (or equivalent) on the converter host. CI's converter job no longer installs imagemagick.

### Frontend (react-app)

- Replace CRA with Vite + Vitest; swap react-helmet for react-helmet-async, axios for native fetch, drop date-diff
  - **Breaking (deployment):** frontend env vars in `react-app/.env` (and any per-environment `.env`) renamed from `REACT_APP_*` to `VITE_*`. Update each deployed environment's config: `REACT_APP_PHOTO_ROOT_URL` → `VITE_PHOTO_ROOT_URL`, `REACT_APP_THEME` → `VITE_THEME`, `REACT_APP_DEFAULT_LANGUAGE` → `VITE_DEFAULT_LANGUAGE`, `REACT_APP_DEFAULT_GALLERY` → `VITE_DEFAULT_GALLERY`, `REACT_APP_INITIAL_GALLERY_VIEW` → `VITE_INITIAL_GALLERY_VIEW`, `REACT_APP_FIRST_WEEKDAY` → `VITE_FIRST_WEEKDAY`. Old names are silently ignored at build time.
- Warm-up dep refresh: jose 4→6, mathjs 10→15, react-icons 4→5, geo-coord 0.1→0.2, jsdom 25→27, globals 16→17, vitest 2→3. Drop unused `@testing-library/user-event`.
- Upgrade to React 18 with coupled deps: react/react-dom/react-is 17→18, react-helmet-async 1→2, react-leaflet 3→4, react-leaflet-markercluster 3→4, react-chartjs-2 3→4, react-i18next 11→14 with i18next 21→23, react-swipeable 6→7, @testing-library/react 12→14
- Upgrade `react-router-dom` 5→7 (skips intermediate v6): `Switch` → `Routes`, `element` prop replaces children, `Redirect` → `Navigate` with explicit `replace`
- Upgrade to React 19 with coupled deps: react/react-dom/react-is 18→19, react-helmet-async 2→3, react-leaflet 4→5, react-leaflet-markercluster 4→5.0.0-rc.0, react-chartjs-2 4→5 with chart.js 3→4, react-i18next 14→17 with i18next 23→26, @testing-library/react 14→16
- Swap `styled-components` for `@emotion/styled` (37 files); the one `createGlobalStyle` site converts to emotion's `Global` component
- Migrate to strict TypeScript across source and tests (8-PR incremental migration covering setup, lib, models, services, stats, components, and tests); drop `prop-types` runtime dep and `allowJs`
- Export `StatsTopic` / `StatsCategory` / `KpiItem` / `ChartSpec` / `TableColumn` / `TableRow` / `UniqueValues` types from `lib/stats`; replaces ~25 `any` annotations threading through Gallery, Filters, and Stats components
- Upgrade Vite 6→8 and `@vitejs/plugin-react` 4→5; production build ~4× faster via Rolldown

### Cross-package

- Add GitHub Actions CI for server, converter, and react-app
- Refresh server and converter dependencies to latest majors: vitest 4, uuid 14, jose 6, yargs 18, TypeScript 6, ESLint 10, chokidar 5, `@types/*` packages
- Patch-bump server and converter dev deps: `@types/node` 25.8→25.9, `tsx` 4.22.1→4.22.2, `typescript-eslint` 8.59.3→8.59.4

## [0.5.1] - 2022-05-02

- Add aspect ratio to statistics
- Fix orientation to keep all values in stats table even when filtered
- Upgrade to react-scripts 5

## [0.5.0] - 2021-12-23

- Add version number (v1) to API path
- Remove support for the old legacy_sqlite3 DB schema
- Add instance metadata API and backing DB
  - Remove the unused legacy SCHEMA_INFO table
  - Add the META table
  - Add new RESTful end-point `/api/v1/meta`
- Use `cdn` from meta as the default photo root URL
- Display the `name` and `description` from meta on the gallery list page
- Fix empty title to be a link to the gallery list

## [0.4.2] - 2021-02-26

- Upgrade all dependencies to latest, including React 17

## [0.4.1] - 2020-08-21

- UI tweaks and fixes
- Major code refactoring
  - Re-organize code hierarchy
  - Switch to using styled components
  - Better unit test coverage

## [0.4.0] - 2020-08-03

- Photo property filters
  - Filter the content by photo properties in any of the topics and categories of statistics
    - General: author, country
    - Time: year/month, year, month, weekday, hour
    - Gear: camera make, camera, lens, camera/lens
    - Exposure: focal length, aperture, shutter speed, sensitivity, EV, LV, resolution
  - Filters within a category are additive, matching all photos that match any of them
  - Filters across categories are subtractive, matching photos that match the filters in all categories
  - Set filters apply in all views
    - Gallery and statistics
  - Filters can be added and cleared in all views
    - Toolbar in all views
    - Clicking on individual values on statistics tables

## [0.3.0] - 2020-07-31

- Statistics view
  - Separate for each gallery, including virtual
- Marker paths to embedded map, in chronological order
- API changes
  - Remove `/api/stats`, moving the statistics generation client-side
  - Flatten the returned `photos` in `/api/gallery`, removing the year/month/day hierarchy

## [0.2.1] - 2020-07-27

- Embedded map with markers of the photo(s) on year, month, day, and photo views
  - Marker popup with small thumbnail and date
  - No grouping of nearby markers
- Language selection and minimal localization
  - English, Finnish, Japanese

## [0.2.0] - 2020-07-25

- Implement new `sqlite3` schema and driver
  - More photo and gallery metadata
  - User and ACL information
  - CRUD
- Implement authentication and authorization
- Implement new command-line tools for managing the DB content, under `server/bin/`
  - `add-user.js`
    - Add a new, or update an existing user
    - ID, password, and ACL information from command-line parameters
  - `add-gallery`
    - Add a new, or update an existing gallery
    - Properties from command-line parameters
  - `add-photo.js`
    - Add new, or update existing photos
    - Input from the JSON produced by [converter](converter) and command-line parameters
    - Also set galleries (unlink & link)
  - Any other management should be done directly to the DB
    - Admin UI is in the pipeline

## [0.1.1] - 2020-07-20

- Usability improvements and polish
- Setup to run in production mode

## [0.1.0] - 2020-07-18

- New front-end app
  - Read-only views for browsing/viewing
    - Front page with list of galleries
      - Can be skipped by setting a default gallery
    - Year view
      - Optionally all years by setting the year parameter negative
      - Calendar layout, with days heat-mapped by number of photos
    - Month view
      - Photos group by day, same as [gallery](https://github.com/vlumi/gallery)
    - Day view
      - Same as month view, but restricted to a single day
    - Single photo view
      - A single photo in larger size with properties
- Back-end API
  - RESTful JSON API
  - Abstract DAO layer for future DB migration
    - Legacy [gallery](https://github.com/vlumi/gallery), read-only DB driver
    - Dummy DB driver for unit tests
  - Currently unused features already implemented
    - Token-based user and access control
    - More photo metadata
- Dependent on parts of [gallery](https://github.com/vlumi/gallery)
  - DB
  - Admin tools
  - Statistics

## Initial commit - 2020-07-04

[1.1.7]: https://github.com/vlumi/photo-diary/compare/v1.1.6...v1.1.7
[1.1.6]: https://github.com/vlumi/photo-diary/compare/v1.1.5...v1.1.6
[1.1.5]: https://github.com/vlumi/photo-diary/compare/v1.1.4...v1.1.5
[1.1.4]: https://github.com/vlumi/photo-diary/compare/v1.1.3...v1.1.4
[1.1.3]: https://github.com/vlumi/photo-diary/compare/v1.1.2...v1.1.3
[1.1.2]: https://github.com/vlumi/photo-diary/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/vlumi/photo-diary/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/vlumi/photo-diary/compare/v1.0.9...v1.1.0
[1.0.9]: https://github.com/vlumi/photo-diary/compare/v1.0.8...v1.0.9
[1.0.8]: https://github.com/vlumi/photo-diary/compare/v1.0.7...v1.0.8
[1.0.7]: https://github.com/vlumi/photo-diary/compare/v1.0.6...v1.0.7
[1.0.6]: https://github.com/vlumi/photo-diary/compare/v1.0.5...v1.0.6
[1.0.5]: https://github.com/vlumi/photo-diary/compare/v1.0.4...v1.0.5
[1.0.4]: https://github.com/vlumi/photo-diary/compare/v1.0.3...v1.0.4
[1.0.3]: https://github.com/vlumi/photo-diary/compare/v1.0.2...v1.0.3
[1.0.2]: https://github.com/vlumi/photo-diary/compare/v1.0.1...v1.0.2
[1.0.1]: https://github.com/vlumi/photo-diary/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/vlumi/photo-diary/compare/v1.0.0-rc.6...v1.0.0
[1.0.0-rc.6]: https://github.com/vlumi/photo-diary/compare/v1.0.0-rc.5...v1.0.0-rc.6
[1.0.0-rc.5]: https://github.com/vlumi/photo-diary/compare/v1.0.0-rc.4...v1.0.0-rc.5
[1.0.0-rc.4]: https://github.com/vlumi/photo-diary/compare/v1.0.0-rc.3...v1.0.0-rc.4
[1.0.0-rc.3]: https://github.com/vlumi/photo-diary/compare/v1.0.0-rc.2...v1.0.0-rc.3
[1.0.0-rc.2]: https://github.com/vlumi/photo-diary/compare/v1.0.0-rc.1...v1.0.0-rc.2
[1.0.0-rc.1]: https://github.com/vlumi/photo-diary/compare/v0.18.0...v1.0.0-rc.1
[0.18.0]: https://github.com/vlumi/photo-diary/compare/v0.17.1...v0.18.0
[0.17.1]: https://github.com/vlumi/photo-diary/compare/v0.17.0...v0.17.1
[0.17.0]: https://github.com/vlumi/photo-diary/compare/v0.16.0...v0.17.0
[0.16.0]: https://github.com/vlumi/photo-diary/compare/v0.15.2...v0.16.0
[0.15.2]: https://github.com/vlumi/photo-diary/compare/v0.15.1...v0.15.2
[0.15.1]: https://github.com/vlumi/photo-diary/compare/v0.15.0...v0.15.1
[0.15]: https://github.com/vlumi/photo-diary/compare/v0.14.0...v0.15.0
[0.14.0]: https://github.com/vlumi/photo-diary/compare/v0.13.0...v0.14.0
[0.13.0]: https://github.com/vlumi/photo-diary/compare/v0.12.1...v0.13.0
[0.12.1]: https://github.com/vlumi/photo-diary/compare/v0.12.0...v0.12.1
[0.12.0]: https://github.com/vlumi/photo-diary/compare/v0.11.0...v0.12.0
[0.11.0]: https://github.com/vlumi/photo-diary/compare/v0.10.0...v0.11.0
[0.10.0]: https://github.com/vlumi/photo-diary/compare/v0.9.1...v0.10.0
[0.9.1]: https://github.com/vlumi/photo-diary/compare/v0.9.0...v0.9.1
[0.9.0]: https://github.com/vlumi/photo-diary/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/vlumi/photo-diary/compare/v0.7.4...v0.8.0
[0.7.4]: https://github.com/vlumi/photo-diary/compare/v0.7.3...v0.7.4
[0.7.3]: https://github.com/vlumi/photo-diary/compare/v0.7.2...v0.7.3
[0.7.2]: https://github.com/vlumi/photo-diary/compare/v0.7.1...v0.7.2
[0.7.1]: https://github.com/vlumi/photo-diary/compare/v0.7.0...v0.7.1
[0.7.0]: https://github.com/vlumi/photo-diary/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/vlumi/photo-diary/compare/v0.5.1...v0.6.0
[0.5.1]: https://github.com/vlumi/photo-diary/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/vlumi/photo-diary/compare/v0.4.2...v0.5.0
[0.4.2]: https://github.com/vlumi/photo-diary/compare/v0.4.1...v0.4.2
[0.4.1]: https://github.com/vlumi/photo-diary/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/vlumi/photo-diary/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/vlumi/photo-diary/compare/v0.2.1...v0.3.0
[0.2.1]: https://github.com/vlumi/photo-diary/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/vlumi/photo-diary/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/vlumi/photo-diary/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/vlumi/photo-diary/releases/tag/v0.1.0
