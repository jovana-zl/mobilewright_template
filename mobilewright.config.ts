import 'dotenv/config';
import { defineConfig } from 'mobilewright';

/** Returns the env value, or undefined when it is missing or empty. */
const env = (name: string): string | undefined => process.env[name]?.trim() || undefined;

const isCI = !!process.env.CI;

const ANDROID_BUNDLE_ID = env('ANDROID_BUNDLE_ID') ?? 'com.example.app';
const IOS_BUNDLE_ID = env('IOS_BUNDLE_ID') ?? 'com.example.app';

/** Mobilewright's Android device server needs Android 9 (API 28) or newer. */
const ANDROID_MIN_OS = '>=9';

export default defineConfig({
  testDir: './tests',
  outputDir: 'test-results',

  /* Timeouts (ms) */
  timeout: 60_000, // per test
  expect: { timeout: 10_000 }, // per assertion

  /* Stability */
  retries: isCI ? 2 : 0,
  forbidOnly: isCI,
  workers: 1, // one device per project; raise when you have a device pool
  fullyParallel: false,

  /* Reporting */
  reporter: [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }]],
  viewTree: 'on-failure', // attach accessibility tree to failed tests

  /* Relaunch the app before each test for a clean state */
  autoAppLaunch: true,

  /* Defaults shared by all projects */
  use: {
    screenshot: 'only-on-failure',
    animations: 'off', // fewer flaky taps
    actionTimeout: 10_000,
    appLaunchTimeout: 30_000,
    installTimeout: 120_000,
  },

  /*
   * Four targets. Pick one with: npm run test:<platform>:<type>
   * Devices are matched by platform + deviceType; set *_ID in .env to pin a
   * specific device (list IDs with `npm run devices`).
   */
  projects: [
    {
      name: 'android-emulator',
      use: {
        platform: 'android',
        deviceType: 'emulator',
        osVersion: ANDROID_MIN_OS,
        deviceId: env('ANDROID_EMULATOR_ID'),
        bundleId: ANDROID_BUNDLE_ID,
        installApps: env('ANDROID_APP_PATH'),
      },
    },
    {
      name: 'android-real',
      use: {
        platform: 'android',
        deviceType: 'real',
        osVersion: ANDROID_MIN_OS,
        deviceId: env('ANDROID_REAL_DEVICE_ID'),
        bundleId: ANDROID_BUNDLE_ID,
        installApps: env('ANDROID_APP_PATH'),
        animations: undefined, // leave real-device settings untouched
      },
    },
    {
      name: 'ios-simulator',
      use: {
        platform: 'ios',
        deviceType: 'simulator',
        deviceId: env('IOS_SIMULATOR_ID'),
        bundleId: IOS_BUNDLE_ID,
        installApps: env('IOS_APP_PATH'), // .app build for simulators
      },
    },
    {
      name: 'ios-real',
      use: {
        platform: 'ios',
        deviceType: 'real',
        deviceId: env('IOS_REAL_DEVICE_ID'),
        bundleId: IOS_BUNDLE_ID,
        installApps: env('IOS_REAL_APP_PATH'), // signed .ipa for real devices
        animations: undefined,
        appLaunchTimeout: 45_000, // real devices launch slower
      },
    },
  ],
});
