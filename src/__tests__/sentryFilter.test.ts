import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('Sentry & Browser IndexedDB Error Filtering', () => {
  const isIgnoredIndexedDbError = (errorMessage: string): boolean => {
    const raw = errorMessage.toLowerCase();
    return (
      raw.includes('database deleted by request of the user') ||
      raw.includes('the user denied permission to access the database')
    );
  };

  it('identifies exact "UnknownError: Database deleted by request of the user"', () => {
    const err = 'UnknownError: Database deleted by request of the user';
    assert.equal(isIgnoredIndexedDbError(err), true);
  });

  it('identifies DOMException with message "Database deleted by request of the user"', () => {
    const err = 'Database deleted by request of the user';
    assert.equal(isIgnoredIndexedDbError(err), true);
  });

  it('does not filter unrelated application exceptions', () => {
    const err = 'TypeError: Cannot read properties of undefined (reading "id")';
    assert.equal(isIgnoredIndexedDbError(err), false);
  });
});
