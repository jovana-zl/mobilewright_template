import type { Dialog } from 'mobilewright';

/**
 * Harmless system or app pop-ups that may appear at any time and should
 * simply be closed. Add entries here when a new one starts breaking tests.
 *
 * Dialogs NOT listed here are left alone, so tests can still assert on
 * real app alerts.
 */
export interface KnownDialog {
  /** Short name, shown in the test report. */
  name: string;
  /** Matched against the dialog title + message. */
  match: RegExp;
  /** What to do: accept (OK/Allow), dismiss (Cancel/Deny), or tap a named button. */
  action: 'accept' | 'dismiss' | { tap: string };
}

export const KNOWN_DIALOGS: KnownDialog[] = [
  {
    // Android 15+: shown for apps not built with 16 KB page-size support.
    name: 'Android 16 KB page-size warning',
    match: /16 KB compatible/i,
    action: 'accept',
  },
  {
    // Android: an app or system process stopped responding.
    name: 'Android ANR (not responding)',
    match: /isn.t responding/i,
    action: { tap: 'Wait' },
  },
];

/** Handles the dialog if it is known. Returns the matched entry, or undefined. */
export async function handleKnownDialog(dialog: Dialog): Promise<KnownDialog | undefined> {
  const text = `${dialog.title()}\n${dialog.message()}`;
  const known = KNOWN_DIALOGS.find((d) => d.match.test(text));
  if (!known) return undefined;

  if (known.action === 'accept') await dialog.accept();
  else if (known.action === 'dismiss') await dialog.dismiss();
  else await dialog.tap(known.action.tap);
  return known;
}
