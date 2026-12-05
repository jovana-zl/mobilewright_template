/**
 * Test users. Defaults are the public demo accounts of Sauce Labs My Demo App.
 * Override the valid user via .env (TEST_USER_EMAIL / TEST_USER_PASSWORD)
 * when testing your own app. Never hard-code real credentials here.
 *
 * Note: the demo app accepts any username/password except the locked-out user.
 */
export interface TestUser {
  username: string;
  password: string;
}

const env = (name: string): string | undefined => process.env[name]?.trim() || undefined;

export const users = {
  /** Can log in successfully. */
  valid: {
    username: env('TEST_USER_EMAIL') ?? 'bod@example.com',
    password: env('TEST_USER_PASSWORD') ?? '10203040',
  },
  /** Exists but is blocked by the app. */
  lockedOut: {
    username: 'alice@example.com',
    password: '10203040',
  },
} satisfies Record<string, TestUser>;
