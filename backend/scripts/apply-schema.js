#!/usr/bin/env node
/**
 * Applies the AdventureShare schema (and optionally demo seed data) directly
 * to a Supabase Postgres database — no copy-pasting into the SQL Editor.
 *
 * Form A — dashboard URI + raw password (the password is encoded for you):
 *   node backend/scripts/apply-schema.js "<session-pooler-uri>" --password "<db-password>" [--seed]
 *   (The URI may still contain the literal [YOUR-PASSWORD] placeholder.)
 *
 * Form B — build from parts:
 *   node backend/scripts/apply-schema.js --ref <project-ref> --password "<db-password>" --host "<pooler-host>" [--seed]
 *   --host = the "aws-0-<region>.pooler.supabase.com" part of the Session
 *   pooler URI. Without --host the direct host db.<ref>.supabase.co is used
 *   (requires IPv6 connectivity).
 *
 * Refuses the paused/wrong project (lopgolvewlpykwpeutxu) and placeholder
 * values. En/em dashes pasted from chat (–seed) are normalized to hyphens.
 */

const fs = require('fs');
const path = require('path');

let Client;
try {
  ({ Client } = require('pg'));
} catch {
  console.error('pg is not installed — run: cd backend && npm install pg');
  process.exit(1);
}

const KNOWN_BAD_REF = 'lopgolvewlpykwpeutxu';
const PLACEHOLDER_RE = /YOUR-|<|\.\.\./i;

// ---- parse args: tolerates --key value, --key=value, en/em dashes, --seed ----
const rawArgs = process.argv.slice(2).map((a) =>
  /^[\u2013\u2014]+[a-zA-Z-]+$/.test(a) ? '--' + a.replace(/^[\u2013\u2014]+/, '') : a
);
const args = {};
const consumed = new Set();
for (let i = 0; i < rawArgs.length; i++) {
  if (consumed.has(i)) continue;
  const m = rawArgs[i].match(/^--([a-zA-Z-]+)(?:=(.*))?$/);
  if (!m) continue;
  const key = m[1].toLowerCase();
  if (key === 'seed') { args.seed = true; consumed.add(i); continue; }
  consumed.add(i);
  if (m[2] !== undefined) { args[key] = m[2]; continue; }
  if (i + 1 < rawArgs.length && !/^-/.test(rawArgs[i + 1])) {
    args[key] = rawArgs[i + 1];
    consumed.add(i + 1);
  } else {
    args[key] = true;
  }
}
const positional = rawArgs.find((a, i) => !consumed.has(i) && !a.startsWith('--'));

const seed = !!args.seed;
const refArg = (args.ref || '').trim();
const password = typeof args.password === 'string' ? args.password : '';
const hostArg = (args.host || '').trim();
let uri = (positional || args.uri || '').trim();

function fail(msg) {
  console.error('❌ ' + msg);
  process.exit(1);
}
function usage() {
  console.error(
    'Usage (pick one form):\n' +
      '  A) node backend/scripts/apply-schema.js "<session-pooler-uri>" --password "<db-password>" [--seed]\n' +
      '  B) node backend/scripts/apply-schema.js --ref <project-ref> --password "<db-password>" --host "<pooler-host>" [--seed]\n' +
      '\nConnection string: Dashboard -> Project Settings -> Database -> Connection string -> Session pooler URI.'
  );
}

if (!uri && !(refArg && password)) { usage(); process.exit(1); }

// If the user passes the dashboard URI with a bracketed password placeholder
// ([YOUR-PASSWORD], [YOUR-DATABASE-PASSWORD], …) plus --password, swap the
// placeholder out before validating — the password override replaces it anyway.
if (password && uri) uri = uri.replace(/\[[A-Z][A-Z0-9_ -]*\]/g, 'PLACEHOLDER_PW');

// ---- guards ----
for (const [name, value] of [['--ref', refArg], ['--host', hostArg], ['connection string', uri]]) {
  if (value && PLACEHOLDER_RE.test(value)) {
    fail(`${name} still contains placeholder text (like "YOUR-REF"). Replace it with the real value from the Supabase dashboard.`);
  }
}
if (password && /YOUR-/i.test(password)) {
  fail('The --password value looks like a placeholder. Use your real database password (Dashboard -> Project Settings -> Database).');
}
if (refArg.includes(KNOWN_BAD_REF) || uri.includes(KNOWN_BAD_REF) || hostArg.includes(KNOWN_BAD_REF)) {
  fail(`That points at the DELETED (wrong) project "${KNOWN_BAD_REF}". Use the kept project's details instead.`);
}

// ---- build the final connection URI ----
let finalUri;
if (refArg && password) {
  // Form B: build from parts (the ref is sanitized; the password is encoded).
  const cleanRef = refArg.replace(/[^a-zA-Z0-9-]/g, '');
  const host = hostArg || `db.${cleanRef}.supabase.co`;
  if (!args.host) {
    console.warn(`ℹ️  No --host given — using the direct host db.${cleanRef}.supabase.co (needs IPv6). Prefer --host from the Session pooler URI.`);
  }
  finalUri = `postgresql://postgres.${cleanRef}:${encodeURIComponent(password)}@${host}:5432/postgres`;
} else {
  // Form A: parse the pasted URI; --password (if given) overrides/encodes it.
  try {
    const u = new URL(uri);
    if (password) u.password = password; // URL setter percent-encodes it
    finalUri = u.toString();
  } catch {
    fail('Could not parse the connection string. Paste the full Session pooler URI (postgresql://…@host:5432/postgres).');
  }
}

// ---- load SQL files ----
const schemaFile = path.join(__dirname, '..', 'migrations', '20261122_initial_schema.sql');
const seedFile = path.join(__dirname, '..', 'migrations', '20261122_seed_demo_data.sql');
const files = [{ label: 'initial schema', file: schemaFile }];
if (seed) files.push({ label: 'demo seed data', file: seedFile });
for (const f of files) {
  if (!fs.existsSync(f.file)) fail(`Missing migration file: ${f.file}`);
}

// ---- connect & apply ----
(async () => {
  const client = new Client({ connectionString: finalUri, ssl: { rejectUnauthorized: false } });
  console.log('Connecting…');
  await client.connect();
  console.log('✅ Connected.');
  for (const f of files) {
    const sql = fs.readFileSync(f.file, 'utf8');
    console.log(`Applying ${f.label} (${path.basename(f.file)})…`);
    await client.query(sql);
    console.log(`  ✓ ${f.label} applied.`);
  }
  const { rows } = await client.query(
    `select table_name from information_schema.tables
     where table_schema = 'public' and table_type = 'BASE TABLE' order by table_name`
  );
  console.log('\nTables in public schema:');
  for (const r of rows) console.log(`  - ${r.table_name}`);
  const gearCount = await client
    .query('select count(*)::int as n from public.gear')
    .then((r) => r.rows[0].n)
    .catch(() => null);
  if (gearCount !== null) console.log(`\nRows in gear: ${gearCount}`);
  await client.end();
  console.log('\n🎉 Done. Restart the API and check: curl http://localhost:3000/health');
})().catch((e) => {
  console.error(`❌ Failed: ${e.message}`);
  process.exit(1);
});
