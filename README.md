# Mobilewright Template

Starter project for mobile UI automation with [Mobilewright](https://mobilewright.dev) 1.0:
Android + iOS, TypeScript, Page Object Model, four device targets.

The example tests run against **Sauce Labs My Demo App** (`apps/mda-2.3.0-27.apk`).
Replace app, screens and tests with your own when starting a new project.

## Project structure

```
mobilewright.config.ts   4 projects (targets), timeouts, reporters
.env.example             app IDs, app paths, device IDs, test users → copy to .env
apps/                    app binaries (.apk / .app / .ipa), git-ignored
src/
  screens/               Page Objects: one class per screen, extends BaseScreen
  fixtures/              extended `test`: screens as fixtures, pop-up handling, app reset
  data/                  test data (users)
tests/                   *.spec.ts files
```

## Setup

**Requirements:** macOS (for iOS), Node.js 22.12+, Xcode (iOS), Android Studio + SDK (Android).

1. Add to `~/.zshrc`, then open a new terminal:
   ```bash
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export JAVA_HOME=$(/usr/libexec/java_home)
   ```
2. Install and configure:
   ```bash
   npm install
   cp .env.example .env      # then edit values
   npm run doctor            # checks Xcode, Android SDK, devices
   ```
3. Start a device and confirm it is listed:
   ```bash
   npm run devices
   ```
4. iOS only: install the Mobilewright agent once per device:
   ```bash
   npx mobilewright install --device <id>
   ```

> **Android 9 (API 28) or newer is required.** On Android 8 and older, Mobilewright's
> device server cannot start and every tap fails. The config only picks Android 9+ devices.

## Running tests

| Target | Command | Device used |
|---|---|---|
| Android emulator | `npm run test:android:emulator` | any running emulator, or `ANDROID_EMULATOR_ID` |
| Android real device | `npm run test:android:real` | USB device, or `ANDROID_REAL_DEVICE_ID` |
| iOS simulator | `npm run test:ios:simulator` | any booted simulator, or `IOS_SIMULATOR_ID` |
| iOS real device | `npm run test:ios:real` | connected iPhone, or `IOS_REAL_DEVICE_ID` |

`npm test` runs all tests on **all four** targets, so every device type must be available.
Normally you pick one target.

### Smoke and regression

| Suite | Tag | What it contains |
|---|---|---|
| Smoke | `@smoke` | Critical paths only, fast. Run after every new build. |
| Regression | `@regression` | Every test (smoke tests included). Run before a release. |

| Target | Smoke | Regression |
|---|---|---|
| Android emulator | `npm run test:android:emulator:smoke` | `npm run test:android:emulator:regression` |
| Android real device | `npm run test:android:real:smoke` | `npm run test:android:real:regression` |
| iOS simulator | `npm run test:ios:simulator:smoke` | `npm run test:ios:simulator:regression` |
| iOS real device | `npm run test:ios:real:smoke` | `npm run test:ios:real:regression` |
| All four targets | `npm run test:smoke` | `npm run test:regression` |

Tagging a test:
```ts
// Whole file / group → @regression
test.describe('Login', { tag: '@regression' }, () => {
  // Critical test → also @smoke
  test('valid user lands on the catalog', { tag: '@smoke' }, async ({ loginScreen }) => { ... });
  // Other tests inherit @regression only
  test('locked-out user is rejected', async ({ loginScreen }) => { ... });
});
```

### More run commands

Add extra options after `--`. They can be combined with any `npm run test:*` script.

```bash
# Select tests
npm run test:android:emulator -- tests/login.spec.ts         # one file
npm run test:android:emulator -- tests/login.spec.ts:14      # one test, by line number
npm run test:android:emulator -- -g "locked-out"             # by test name (regex)
npm run test:android:emulator -- -g "@smoke" -G "cart"       # smoke, but skip tests matching "cart"
npm run test:android:emulator -- --project=ios-simulator     # add a second target to the run

# Preview without running
npm run test:list                                            # list all tests on all targets
npm run test:list -- --project=android-emulator -g @smoke    # list smoke tests for one target

# Stop early / timeouts
npm run test:android:emulator -- -x                          # stop at the first failure
npm run test:android:emulator -- --max-failures=3            # stop after 3 failures
npm run test:android:emulator -- --timeout=120000            # per-test timeout (ms)

# Stability
npm run test:android:emulator -- --retries=2                 # retry failed tests
npm run test:flaky-check -- --project=android-emulator       # run each test 5x, fail if flaky
npm run test:android:emulator -- --repeat-each=10 -g "login" # repeat specific tests

# Reports
npm run test:android:emulator -- --reporter=dot              # compact console output
npm run report                                               # open last HTML report

# CI: split the suite over several machines
npm run test:android:emulator -- --shard=1/3                 # machine 1 of 3
```

### Device tools

```bash
npm run devices      # list connected devices, simulators, emulators (with IDs)
npm run doctor       # check Xcode, Android SDK, Java, devices
npm run inspect      # Mobilewright Inspector: browse the screen, find element IDs
npm run codegen      # record taps on a device and generate test code
npm run typecheck    # TypeScript check, no device needed
```

App install: if `ANDROID_APP_PATH` / `IOS_APP_PATH` / `IOS_REAL_APP_PATH` is set, the app
is installed before the run. Leave empty to use the app already on the device.
iOS simulators need a `.app` build, real iPhones a signed `.ipa`.

## Writing tests

```ts
import { test, expect } from '../src/fixtures';
import { users } from '../src/data';

test.use({ resetAppData: true }); // optional: start each test with clean app data

test('valid user lands on the catalog', async ({ productsScreen, loginScreen }) => {
  await productsScreen.openLogin();
  await loginScreen.login(users.valid.username, users.valid.password);
  await expect(productsScreen.title).toHaveText('Products');
});
```

Always import `test` from `src/fixtures`, not from `@mobilewright/test`. Otherwise
screens, pop-up handling and app reset are not available.

Tag every new `describe` with `@regression`, and add `@smoke` only to the few tests
that prove the app's main flows work.

### Adding a screen

1. Create `src/screens/HomeScreen.ts` extending `BaseScreen`.
2. Define `trait`: one element that exists **only** on this screen.
3. Add elements as getters, using `byTestId({ android: '...', ios: '...' })`.
   On Android the short resource-id is enough (`loginBtn`, not `com.app:id/loginBtn`).
4. Export it in `src/screens/index.ts`.
5. Add one fixture line in `src/fixtures/index.ts`:
   ```ts
   homeScreen: async ({ screen, os }, use) => use(new HomeScreen(screen, os)),
   ```

Find element IDs with `npm run inspect` or `npm run codegen`.

### Handling pop-ups

Harmless system pop-ups are closed automatically. The list is in
`src/fixtures/dialogs.ts` (for example the Android 16 "app isn't 16 KB compatible" warning).
Add an entry when a new one blocks tests:

```ts
{ name: 'Rate this app', match: /rate (this|our) app/i, action: { tap: 'Not now' } },
```

Pop-ups not in the list are left alone, so tests can assert on real app alerts.

## Reports

- Console: list reporter
- HTML: `mobilewright-report/` (`npm run report`), including screenshots and the
  accessibility tree of failed tests
- JUnit: `test-results/junit.xml` (for CI)

On CI (`CI=true`), failed tests are retried twice and `test.only` fails the run.
