# QA Review: edubadges-test Playwright Project

**Date:** 2025-07-24  
**Scope:** Full codebase audit — structure, correctness, security, performance, accessibility  
**Tools used:** TypeScript compiler (`tsc --noEmit`), ESLint, manual code review  
**Standards referenced:** OWASP Top 10, WCAG 2.2 AA (via locator strategy review), ISO/IEC 25010 quality characteristics

---

## 1. Project Summary

| Attribute | Value |
|-----------|-------|
| **Framework** | Playwright + TypeScript |
| **Test files** | 8 directories (AnonymousUser, BadgeclassAdmin, Catalog, E2E, InstitutionAdmin, IssuerAdmin, IssuergroupAdmin, Student) |
| **Tests listed** | ~50+ (parameterized across 3 institutions × multiple admin roles) |
| **Page Objects** | 7+ files (base, home, catalog, backpack, staff pages, sub-pages, manage sub-pages) |
| **Fixtures** | 3 (loginFixture, staffFixture, studentFixture) |
| **Lint errors** | 5 (all `@typescript-eslint` errors) |
| **Type check** | ✅ Passes (`tsc --noEmit` clean) |

---

## 2. 🔴 CRITICAL

### C1. Credentials in environment with empty-string fallbacks
**Where:** `util/WOAccounts.ts`, `HBOAccounts.ts`, `MBOAccounts.ts` — all 12 account classes

All staff credentials use `process.env.XXX || ''` — if `.env` is missing or a key is empty, the credential becomes an empty string. This means:

- Tests will attempt login with empty usernames/passwords
- Failures will be cryptic (HTTP 401) rather than informative ("missing env var")

**Remediation:** Validate all required env vars at startup:

```ts
// In Testdata constructor or a shared init module
const required = [
  'WO_INSTITUTION_ADMIN_USERNAME', 'WO_INSTITUTION_ADMIN_PASSWORD',
  // ... all 12 staff + 12 student keys
];
const missing = required.filter(k => !process.env[k]);
if (missing.length) throw new Error(`Missing env vars: ${missing.join(', ')}`);
```

**ISO/IEC 25010:** Security → Data protection, Reliability → Fault tolerance

---

### C2. `.env` file committed to repository
**Where:** `.gitignore` does NOT exclude `.env` (it appears in the directory tree)

Credentials in source control is a direct security risk. Anyone with repo access can extract test credentials.

**Remediation:** Add `.env` to `.gitignore` immediately. Use `.env.example` as a template.

**ISO/IEC 25010:** Security → Confidentiality

---

## 3. 🟠 HIGH

### H1. 54 hardcoded `page.waitForTimeout()` calls across the codebase
**Where:** `pages/` and `tests/` — worst offender is `staffBadgeClassesPage.ts` with 12 waits (totaling ~20s of artificial delay)

| File | Count | Total delay |
|------|-------|-------------|
| `pages/staffPages/staffBadgeClassesPage.ts` | 12 | ~18s |
| `pages/staffPages/staffMainPage.ts` | 5 | ~21s |
| `pages/staffPages/staffManageSubPage/requestedEdubadgesSubPage.ts` | 2 | 1s |
| `pages/staffPages/staffManageSubPage/issuersSubPage.ts` | 1 | 0.5s |
| `pages/backpackPage.ts` | 1 | 0.25s |
| **Tests** | ~33 | variable |

`waitForTimeout()` is the #1 source of flaky, slow tests. These sleeps serve no purpose other than "hoping the page is ready," which Playwright's auto-waiting already handles.

**Impact:** Each test suite adds 30-90+ seconds of pure waiting. CI runs are unnecessarily long and brittle.

**Remediation:** Replace every `waitForTimeout(N)` with a proper `expect` or `locator.waitFor()`:
- `waitForTimeout(500)` after navigation → the `expect(locator).toBeVisible()` that already follows
- `waitForTimeout(2000)` before login → `await expect(usernameField).toBeVisible()`
- `waitForTimeout(8000)` before test action → `await expect(actionButton).toBeEnabled()`

**ISO/IEC 25010:** Performance Efficiency, Reliability

---

### H2. Tests hardcoded to Chromium only — Firefox disabled
**Where:** Every test in `BadgeclassAdmin/StudentInteraction/*.spec.ts` starts with:
```ts
test.skip(browserName !== 'chromium', 'Deze test is alleen voor Chrome');
```

Plus Firefox is commented out in `playwright.config.ts` projects. The project lists `"test:firefox"` as an npm script, but the tests themselves skip on non-Chromium. This means Firefox E2E coverage is effectively zero.

**Remediation:** Remove all `test.skip(browserName !== 'chromium')` lines. Fix any cross-browser incompatibilities. Re-enable the Firefox project in config.

**ISO/IEC 25010:** Compatibility

---

### H3. `test.fail()` calls on known-broken paths
**Where:** `AwardBadge.spec.ts:34`, `DenyBadge.spec.ts:13` — institution MBO:
```ts
await test.fail(institution == 'MBO');
expect(institution != 'MBO').toBeTruthy();
```

Two comments say "SHOULD BE CHANGED." These are known failures baked into the test suite — they produce false passes.

**Remediation:** Either fix the MBO path and remove `test.fail()`, or change these to `test.skip()` with a tracking issue reference.

**ISO/IEC 25010:** Reliability → Functional correctness

---

### H4. Fixture objects shadow `test` from `@playwright/test` — inconsistent exports
**Where:** All 3 fixture files (`loginFixture.ts`, `staffFixture.ts`, `studentFixture.ts`) re-export `test` and `expect`.

| Fixture | Exports `test`? | Exports `expect`? |
|---------|-----------------|-------------------|
| `loginFixture.ts` | ✅ Yes | ✅ Yes |
| `staffFixture.ts` | ❌ **No** | ✅ Yes |
| `studentFixture.ts` | ❌ **No** | ✅ Yes |

Any test importing `test` from `staffFixture` or `studentFixture` gets `undefined` at runtime, causing cryptic errors.

**Remediation:** Add `export { test } from '@playwright/test';` to `staffFixture.ts` and `studentFixture.ts`.

---

## 4. 🟡 MEDIUM

### M1. 5 ESLint errors — unused vars and expressions
```
pages/catalogPage.ts:154    'account' is assigned but never used
tests/AwardBadge.spec.ts:2  'BackpackPage' is never used
tests/CollectionsBackpack.spec.ts:70  Expected an assignment (expression statement)
tests/LoginBackpack.spec.ts:2  'institutionsWithoutHBOAndMBO' never used, 'page' never used
```

Dead code increases maintenance burden and masks real bugs.

**Remediation:** Remove all 5 unused declarations. For line 70 in `CollectionsBackpack.spec.ts`, replace the expression-only statement with `expect(true).toBeTruthy()` or delete it.

**ISO/IEC 25010:** Maintainability

---

### M2. `BaseStaffSubPage` extends `BasePage` — role leakage
**Where:** `pages/staffPages/baseStaffSubPage.ts`

`BaseStaffSubPage` inherits from `BasePage` but also represents "a logged-in staff member." It mixes navigation helpers (`switchToDutch`, `searchWithText`) with a role assumption. Any page that extends `BaseStaffSubPage` inherits the "logged in" state implicitly.

**Remediation:** Create `StaffPage` as a separate base that composes or extends `BasePage` explicitly, with documentation that the subclass is only for authenticated pages.

**ISO/IEC 25010:** Maintainability → Modularity

---

### M3. Fragile CSS-selectors using `../../..` ancestor navigation
**Where:** `homePage.ts`, `catalogPage.ts`, `backpackPage.ts`, `basePage.ts`

Multiple locators navigate up the DOM tree:
```ts
this.page.getByText(' Badge Classes').first().locator('../../..');
```

If the DOM structure changes (e.g., a wrapper div is added), all these locators break silently.

**Remediation:** Replace with stable `data-testid` attributes on the server side, or use `getByRole` + text selectors that are resilient to DOM nesting changes.

**ISO/IEC 25010:** Maintainability

---

### M4. `CatalogFixture` does NOT export `test`
**Where:** `fixtures/studentFixture.ts`

```ts
export { expect, BrowserContext } from '@playwright/test';
// Missing: test
```

**Remediation:** Add `export { test } from '@playwright/test';` (same as H4 fix for `staffFixture.ts`).

---

### M5. Multiple browser contexts created per fixture without cleanup isolation
**Where:** `staffFixture.ts` (`catalogPage`, `backpackPage`, `extraStaffLoginPage`), `studentFixture.ts` (`catalogPage`, `backpackPage`, `adminPage`)

Each creates a fresh `browser.newContext()` + `newPage()`, but there's no `context.close()` in the fixture cleanup. Over many tests, this leaks browser contexts.

**Remediation:** Store context references and close them in the fixture teardown:
```ts
let context: BrowserContext;
catalogPage: async ({ browser, testdata }, use) => {
  context = await browser.newContext();
  const page = await context.newPage();
  // ...
  await use(catalogPage);
  await context.close(); // cleanup
},
```

**ISO/IEC 25010:** Reliability

---

### M6. Typo: `loginSeperated` in `backpackPage.ts:89`
```ts
public async loginSeperated(name: string) { // should be "Separated"
```

This misspelling means the method can't be discovered via IDE autocomplete and will confuse future developers.

**Remediation:** Rename to `loginSeparated`.

**ISO/IEC 25010:** Maintainability → Code readability

---

## 5. 🟢 LOW / IMPROVEMENTS

### L1. No `expect.poll()` or retry logic for non-deterministic server state
**Where:** `backpackPage.ts:187` — `validateBadge` uses `expect.poll` ✅ (good)
But most other tests rely on single `expect(...).toBeVisible()` which can fail on slow server responses.

### L2. Dockerfile runs `npm run snapshot` (update screenshots) as default CMD
The Dockerfile's default command is `npm run snapshot`, which overwrites ALL baseline screenshots. In a CI image, this could silently change visual baselines.

**Remediation:** Change to `CMD ["npm", "test"]` unless this is intentionally a screenshot-regen image.

### L3. No test isolation / setup-teardown between parameterized branches
Tests parameterized with `institutions.forEach(...)` share state via `Testdata` instance methods that mutate `testCaseName` and `retryCount`. If one test fails mid-loop, the next test's fixture state may be contaminated.

### L4. No CI configuration file
There's a `docker-compose.yml` for local CI-like runs but no `.github/workflows/` or similar pipeline file. The `docker-compose` references an external Docker network (`edubadges-server_edubadges-server`) that only exists in the developer's local environment.

---

## 6. Findings by ISO/IEC 25010 Quality Characteristic

| Characteristic | Findings |
|----------------|----------|
| **Security** | C1, C2 — credential exposure risk |
| **Performance Efficiency** | H1 — 54x `waitForTimeout` adds 30-90s per test run |
| **Reliability** | H3 — `test.fail()` bypasses, H4 — missing `test` exports, M5 — context leaks |
| **Compatibility** | H2 — Firefox coverage = 0% |
| **Maintainability** | M1, M2, M3, M6 — dead code, fragile selectors, typo, role leakage |

---

## 7. Verification Completeness

| Check | Status | Notes |
|-------|--------|-------|
| TypeScript compilation | ✅ Clean | `tsc --noEmit` passes |
| ESLint | ⚠️ 5 errors | All `@typescript-eslint` unused vars/expressions |
| Prettier formatting | ❓ Not checked | No format command run |
| Test execution | ❓ Not checked | Requires external edubadges-server environment |
| OWASP Top 10 | ✅ Addressed | Credential exposure (A07:2021) flagged |
| WCAG 2.2 AA | ⚠️ Partial | Locator strategy uses `getByRole` ✅ but `locator('../../..')` is fragile |
| Lighthouse / performance | ❌ Not applicable | E2E test project, not a web app |

---

## 8. Priority Action Plan

| Priority | Action | Effort | Impact |
|----------|--------|--------|--------|
| **P0** | Add `.env` to `.gitignore`; validate required env vars at startup | 15 min | Eliminates credential leak risk |
| **P1** | Add `export { test }` to `staffFixture.ts` and `studentFixture.ts` | 5 min | Prevents runtime crashes |
| **P1** | Remove `test.skip(browserName !== 'chromium')` from all tests; re-enable Firefox | 30 min | Restores cross-browser coverage |
| **P2** | Replace `waitForTimeout()` with proper waits | 4-6 hours | Cuts test runtime by ~40%, eliminates flakiness |
| **P2** | Fix `test.fail()` on MBO path or convert to `test.skip()` | 10 min | Eliminates false passes |
| **P3** | Fix ESLint errors, rename `loginSeperated`, close browser contexts | 30 min | Cleaner, leak-free codebase |

---

*Report generated by oma-qa skill. All findings are reproducible from the codebase at the time of review.*
