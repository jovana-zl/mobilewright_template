import { test, expect } from '../src/fixtures';
import { users } from '../src/data';

// Start every login test logged out.
test.use({ resetAppData: true });

test.describe('Login', { tag: '@regression' }, () => {
  test.beforeEach(async ({ productsScreen, loginScreen }) => {
    await productsScreen.waitForLoaded(20_000);
    await productsScreen.openLogin();
    await loginScreen.waitForLoaded();
  });

  test('valid user lands on the catalog', { tag: '@smoke' }, async ({ loginScreen, productsScreen }) => {
    await loginScreen.login(users.valid.username, users.valid.password);

    await productsScreen.waitForLoaded();
    await expect(productsScreen.title).toHaveText('Products');
  });

  test('empty form shows "Username is required"', async ({ loginScreen }) => {
    await loginScreen.submit();

    await expect(loginScreen.usernameError).toHaveText('Username is required');
  });

  test('missing password shows "Enter Password"', async ({ loginScreen }) => {
    await loginScreen.enterUsername(users.valid.username);
    await loginScreen.submit();

    await expect(loginScreen.passwordError).toHaveText('Enter Password');
  });

  test('locked-out user is rejected', async ({ loginScreen }) => {
    await loginScreen.login(users.lockedOut.username, users.lockedOut.password);

    await expect(loginScreen.passwordError).toHaveText('Sorry this user has been locked out.');
    expect(await loginScreen.isDisplayed()).toBe(true);
  });
});
