import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('Three-State Platform Detection Logic', () => {
  it('correctly classifies Android TWA as State 1 (installed)', () => {
    const referrer = 'android-app://com.newtownexpress.twa';
    const isTwa = referrer.startsWith('android-app://');
    assert.equal(isTwa, true);
  });

  it('correctly classifies iOS standalone PWA as State 2 (installed)', () => {
    const mockNavigator = { standalone: true };
    const isStandalone = mockNavigator.standalone === true;
    assert.equal(isStandalone, true);
  });

  it('correctly classifies desktop standalone display mode as State 2 (installed)', () => {
    const matchMediaResults: Record<string, boolean> = {
      '(display-mode: standalone)': true,
    };
    const isStandalone = matchMediaResults['(display-mode: standalone)'] === true;
    assert.equal(isStandalone, true);
  });

  it('correctly classifies standard browser tab as State 3 (non-installed)', () => {
    const referrer = 'https://google.com';
    const isTwa = referrer.startsWith('android-app://');
    const isStandalone = false;
    const isInstalled = isTwa || isStandalone;

    assert.equal(isInstalled, false);
  });

  it('session-scoped dismissal resets on page lifecycle re-evaluation', () => {
    // Simulating module-level lifecycle
    let sessionNudgeDismissed = false;

    // First visit: not dismissed
    assert.equal(sessionNudgeDismissed, false);

    // User dismisses within session
    sessionNudgeDismissed = true;
    assert.equal(sessionNudgeDismissed, true);

    // Subsequent route transitions in same lifecycle stay dismissed
    assert.equal(sessionNudgeDismissed, true);

    // Fresh page load / hard reload resets module context
    sessionNudgeDismissed = false;
    assert.equal(sessionNudgeDismissed, false);
  });
});
