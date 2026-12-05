import type { Locator, Screen } from 'mobilewright';

export type Platform = 'ios' | 'android';

/** A value that differs per platform, e.g. a test ID or a label. */
export type PlatformValue<T> = { android: T; ios: T };

/**
 * Base class for all screen objects.
 *
 * Every screen defines a `trait`: one element that proves the screen is
 * shown. `waitForLoaded()` and `isDisplayed()` use it.
 */
export abstract class BaseScreen {
  /** Element that uniquely identifies this screen. */
  protected abstract readonly trait: Locator;

  constructor(
    protected readonly screen: Screen,
    protected readonly platform: Platform,
  ) {}

  // ---------- Platform helpers ----------

  protected get isAndroid(): boolean {
    return this.platform === 'android';
  }

  protected get isIOS(): boolean {
    return this.platform === 'ios';
  }

  /** Pick the value for the current platform. */
  protected select<T>(values: PlatformValue<T>): T {
    return values[this.platform];
  }

  /**
   * Locate by test ID (Android resource-id / iOS accessibilityIdentifier).
   * Pass one string if both platforms use the same ID, or an object if they differ.
   */
  protected byTestId(id: string | PlatformValue<string>): Locator {
    return this.screen.getByTestId(typeof id === 'string' ? id : this.select(id));
  }

  // ---------- Screen state ----------

  /** Wait until this screen is visible. Returns `this` for chaining. */
  async waitForLoaded(timeout?: number): Promise<this> {
    await this.trait.waitFor({ state: 'visible', timeout });
    return this;
  }

  /** True if the screen is shown right now (does not wait). */
  async isDisplayed(): Promise<boolean> {
    return this.trait.isVisible();
  }

  // ---------- Common actions ----------

  /** Scroll until the element is on screen, then tap it. */
  protected async scrollAndTap(locator: Locator, maxSwipes = 10): Promise<void> {
    await locator.scrollIntoViewIfNeeded({ maxSwipes });
    await locator.tap();
  }

  /** Clear a field and type text. Use `secret` for passwords (masked in reports). */
  protected async type(locator: Locator, text: string, secret = false): Promise<void> {
    await locator.fill(text, { mask: secret });
  }

  async hideKeyboard(): Promise<void> {
    if (await this.screen.keyboard.isVisible()) {
      await this.screen.keyboard.hide();
    }
  }

  async swipe(direction: 'up' | 'down' | 'left' | 'right'): Promise<void> {
    await this.screen.swipe(direction);
  }

  /** Android: hardware BACK. iOS: Mobilewright's back navigation. */
  async goBack(): Promise<void> {
    await this.screen.goBack();
  }

  async takeScreenshot(): Promise<Buffer> {
    return this.screen.screenshot();
  }
}
