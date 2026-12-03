const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('Supabase browser client uses the MargeMaline project and a publishable key', () => {
  const match = html.match(/createClient\\('([^']+)',\\s*'([^']+)'/);
  assert.ok(match, 'Supabase client initializer exists');
  assert.equal(match[1], 'https://ikehndxyhrutkygomucb.supabase.co');
  assert.match(match[2], /^sb_publishable_[A-Za-z0-9_-]+$/);
});

test('password sign-in remains enabled and goes through Supabase Auth', () => {
  assert.match(html, /signInWithPassword\\(/);
});
