import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';

// Made-up "mock_" / "dev_" tokens are a local stand-in for when Firebase is not set up at all.
// An API route must never accept one after Firebase has refused it.
test('no API route accepts a stand-in token once Firebase has rejected it', () => {
  const api = path.join(process.cwd(), 'src/app/api');
  const routes = readdirSync(api, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('route.ts'));
  assert.ok(routes.length > 5);
  for (const route of routes) {
    assert.doesNotMatch(readFileSync(path.join(api, route), 'utf8'), /startsWith\(['"](mock_|dev_)/, route);
  }
});
