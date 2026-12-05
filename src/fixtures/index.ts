import { test as base, expect } from '@mobilewright/test';
import type { Dialog } from 'mobilewright';
import { LoginScreen, ProductDetailsScreen, ProductsScreen, type Platform } from '../screens';
import { handleKnownDialog } from './dialogs';

type Options = {
  /**
   * Clear the app's data (login, cart, settings) and relaunch before each test.
   * Enable per file with: test.use({ resetAppData: true })
   * Skipped on real iOS devices, where Mobilewright cannot clear app data.
   */
  resetAppData: boolean;
};

type Fixtures = {
  /** Current platform, guaranteed to be set (fails fast if the project has none). */
  os: Platform;
  /** Auto: closes harmless pop-ups listed in dialogs.ts. */
  autoHandleDialogs: void;
  /** Auto: applies the resetAppData option. */
  autoResetAppData: void;

  loginScreen: LoginScreen;
  productsScreen: ProductsScreen;
  productDetailsScreen: ProductDetailsScreen;
};

export const test = base.extend<Options & Fixtures>({
  resetAppData: [false, { option: true }],

  os: async ({ platform }, use) => {
    if (!platform) throw new Error('No platform set. Run with --project=<name> (see mobilewright.config.ts).');
    await use(platform);
  },

  autoResetAppData: [
    async ({ resetAppData, device, bundleId, os, deviceType }, use, testInfo) => {
      if (resetAppData && bundleId) {
        if (os === 'ios' && deviceType === 'real') {
          testInfo.annotations.push({ type: 'warning', description: 'resetAppData skipped: not supported on real iOS devices' });
        } else {
          await device.terminateApp(bundleId);
          await device.clearAppData(bundleId);
          await device.launchApp(bundleId);
        }
      }
      await use();
    },
    { auto: true },
  ],

  autoHandleDialogs: [
    async ({ screen }, use, testInfo) => {
      const handler = async (dialog: Dialog) => {
        const known = await handleKnownDialog(dialog);
        if (known) testInfo.annotations.push({ type: 'dialog', description: `Closed: ${known.name}` });
      };
      screen.on('dialog', handler);
      await use();
      screen.off('dialog', handler);
    },
    { auto: true },
  ],

  // ---------- Screens: add one line per new screen ----------
  loginScreen: async ({ screen, os }, use) => use(new LoginScreen(screen, os)),
  productsScreen: async ({ screen, os }, use) => use(new ProductsScreen(screen, os)),
  productDetailsScreen: async ({ screen, os }, use) => use(new ProductDetailsScreen(screen, os)),
});

export { expect };
