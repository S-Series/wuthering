const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const strip = sql => sql.replace(/--[^\n]*/g, '');
const tables = ['users', 'memberships', 'character_data', 'event_logs',
  'board_posts', 'board_comments', 'dev_analytics_daily', 'render_request_states'];

test('patch only revokes from browser-facing roles, in one transaction', () => {
  const statements = strip(read('revoke_public_role_access.sql')).replace(/\s+/g, ' ').trim();
  assert.equal(statements,
    "begin; set local lock_timeout = '3s'; set local statement_timeout = '30s'; " +
    `revoke all privileges on table ${tables.map(table => `public.${table}`).join(', ')} from anon, authenticated; ` +
    'revoke all on function public.refresh_board_post_comment_count() from public, anon, authenticated; commit;');
  assert.doesNotMatch(statements, /service_role|\bgrant\b|policy|row level security|trigger|\bdrop\b/i);
});
test('every function defined in the repository DDL is revoked from anon and authenticated', () => {
  const sources = fs.readdirSync(__dirname)
    .filter(name => name.endsWith('.sql') && !name.startsWith('verify_'))
    .map(name => strip(read(name)).replace(/\s+/g, ' ')).join(' ');
  const defined = [...sources.matchAll(/create or replace function (public\.\w+)\s*\(/gi)].map(match => match[1]);
  assert.deepEqual([...new Set(defined)].sort(), [
    'public.increment_board_post_view', 'public.merge_character_cloud_data', 'public.refresh_board_post_comment_count']);
  for (const name of defined) {
    const revokes = [...sources.matchAll(new RegExp(`revoke all on function ${name.replace('.', '\\.')}\\([^)]*\\) from ([^;]+);`, 'gi'))]
      .flatMap(match => match[1].split(',').map(role => role.trim()));
    for (const role of ['public', 'anon', 'authenticated']) {
      assert.ok(revokes.includes(role), `${name} is not revoked from ${role}`);
    }
  }
});
test('verification is read-only and covers every table and function', () => {
  const sql = strip(read('verify_revoke_public_role_access.sql'));
  assert.match(sql, /begin read only;/i);
  assert.doesNotMatch(sql, /\b(grant|revoke|insert|update|delete|truncate|nextval)\b(?!')/i);
  assert.doesNotMatch(sql, /select\s+public\.(increment_board_post_view|merge_character_cloud_data|refresh_board_post_comment_count)/i);
  for (const table of tables) assert.match(sql, new RegExp(`'${table}'`));
  for (const fn of ['refresh_board_post_comment_count()', 'increment_board_post_view(uuid)', 'merge_character_cloud_data(uuid,text,jsonb)']) {
    assert.ok(sql.includes(`'public.${fn}'`), fn);
  }
  assert.match(sql, /pg_policies/);
  assert.match(sql, /pg_get_triggerdef/);
});
