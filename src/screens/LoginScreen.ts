import type { Locator } from 'mobilewright';
import { BaseScreen } from './BaseScreen';

/**
 * Login screen of the example app (Sauce Labs My Demo App).
 * Open it via ProductsScreen.openLogin().
 *
 * Android IDs are taken from the real app. iOS IDs are placeholders:
 * update them with `npm run inspect` once you have the iOS build.
 */
export class LoginScreen extends BaseScreen {
  // ---------- Elements ----------

  protected get trait(): Locator {
    return this.loginButton;
  }

  get usernameInput(): Locator {
    return this.byTestId({ android: 'nameET', ios: 'Username input field' });
  }

  get passwordInput(): Locator {
    return this.byTestId({ android: 'passwordET', ios: 'Password input field' });
  }

  get loginButton(): Locator {
    return this.byTestId({ android: 'loginBtn', ios: 'Login button' });
  }

  get usernameError(): Locator {
    return this.byTestId({ android: 'nameErrorTV', ios: 'Username-error-message' });
  }

  get passwordError(): Locator {
    return this.byTestId({ android: 'passwordErrorTV', ios: 'Password-error-message' });
  }

  // ---------- Actions ----------

  async enterUsername(username: string): Promise<void> {
    await this.type(this.usernameInput, username);
  }

  async enterPassword(password: string): Promise<void> {
    await this.type(this.passwordInput, password, true);
  }

  async submit(): Promise<void> {
    await this.hideKeyboard();
    await this.loginButton.tap();
  }

  /** Full login flow. */
  async login(username: string, password: string): Promise<void> {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.submit();
  }
}
