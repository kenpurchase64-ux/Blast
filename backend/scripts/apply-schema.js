#!/usr/bin/env node
/**
 * Applies the AdventureShare schema (and optionally demo seed data) directly
 * to a Supabase Postgres database — no copy-pasting into the SQL Editor.
 *
 * Usage:
 *   node backend/scripts/apply-schema.js "<connection-string>" [--seed]
 *
 * Connection string: Supabase Dashboard → Project Settings → Database →
 * Connection string → "Session pooler" URI, with [YOUR-PASSWORD] replaced.
 * (The pooler URI works from any network; the direct URI needs IPv6.)
 *
 * The script refuses the paused/wrong project (lopgolvewlpykwpeutxu).
 */

const fs = require('fs');
const path = require('path');

let Client;
try {
  ({ Client } = require('pg'));
} catch {
  console.error("pg is not installed — run: cd backend && npm install pg");
  process.exit(1);
}

const args = process.argv.slice(2);
const connStr = (args.find((a) => !a.startsWith('--')) || '').trim();
const doSeed = args.includes('--seed');

if (!connStr) {
  console.error(
    'Usage: node backend/scripts/apply-schema.js "<connection-string>" [--seed]\n' +
      '  e.g. node backend/scripts/apply-schema.js "postgresql://postgres.<ref>:<password>@aws-0-...pooler.supabase.com:5432/postgres" --seed',
  );
  process.exit(1);
}

// Guard against accidentally running DDL on the paused/wrong project.
const KNOWN_BAD_REF = 'lopgolvewlpykwpeutxu';
if (connStr.includes(KNOWN_BAD_REF)) {
  console.error(
    `❌ This connection string points at the PAUSED (wrong) project "${KNOWN_BAD_REF}". ` +
      'Use the kept project\'s connection string instead.',
  );
  process.exit(1);
}

const schemaFile = path.join(__dirname, '..', 'migrations', '20261122_initial_schema.sql');
const seedFile = path.join(__dirname, '..', 'migrations', '20261122_seed_demo_data.sql');

const files = [{ label: 'initial schema', file: schemaFile }];
if (doSeed) files.push({ label: 'demo seed data', file: seedFile });

(async () => {
  for (const f of files) {
    if (!fs.existsSync(f.file)) {
      throw new Error(`Missing migration file: ${f.file}`);
    }
  }

  const client = new Client({
    connectionString: connStr,
    ssl: { rejectUnauthorized: false },
  });

  console.log('Connecting…');
  await client.connect();
  console.log('✅ Connected.');

  for (const f of files) {
    const sql = fs.readFileSync(f.file, 'utf8');
    console.log(`Applying ${f.label} (${path.basename(f.file)})…`);
    await client.query(sql);
    console.log(`  ✓ ${f.label} applied.`);
  }

  // Quick verification: list tables in the public schema.
  const { rows } = await client.query(
    `select table_name from information_schema.tables
     where table_schema = 'public' and table_type = 'BASE TABLE'
     order by table_name`,
  );
  console.log('');
  console.log('Tables in public schema:');
  for (const r of rows) console.log(`  - ${r.table_name}`);

  const gearCount = await client
    .query('select count(*)::int as n from public.gear')
    .then((r) => r.rows[0].n)
    .catch(() => null);
  if (gearCount !== null) {
    console.log(`\nRows in gear: ${gearCount}`);
  }

  await client.end();
  console.log('\n🎉 Done. Restart the API and check: curl http://localhost:3000/health');
})().catch((e) => {
  console.error(`❌ Failed: ${e.message}`);
  process.exit(1);
});
