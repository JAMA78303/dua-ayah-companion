/**
 * Runs the real migrations, in order, against an in-memory Postgres (PGlite) with a small stand-in for
 * Supabase's auth schema and roles, then checks the resulting data and permissions.
 */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

import { SUNNAH_SITUATIONS } from "@/lib/content/sunnahSituations";
import { isValidAyahRef } from "@/lib/quran/verseCounts";
import { EMOTION_CATEGORIES } from "@/types/emotions";

const MIGRATIONS_DIR = path.resolve(__dirname, "../migrations");
const migrationFiles = readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith(".sql")).sort();
const readMigration = (file: string) => readFileSync(path.join(MIGRATIONS_DIR, file), "utf8");

const SUPABASE_SHIM = `
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
  CREATE SCHEMA auth;
  CREATE TABLE auth.users (id uuid PRIMARY KEY, email text);
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE
    AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  GRANT USAGE ON SCHEMA auth, public TO anon, authenticated, service_role;
  GRANT EXECUTE ON FUNCTION auth.uid() TO anon, authenticated;
  ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
`;

/** Top-level statements, respecting quotes, dollar-quoted bodies and comments. */
function splitStatements(sql: string): string[] {
  const out: string[] = [];
  let cur = "";
  let i = 0;
  while (i < sql.length) {
    const ch = sql[i]!;
    if (ch === "-" && sql[i + 1] === "-") {
      const nl = sql.indexOf("\n", i);
      i = nl < 0 ? sql.length : nl;
      continue;
    }
    const dollar = ch === "$" ? /^\$[A-Za-z_]*\$/.exec(sql.slice(i)) : null;
    if (dollar) {
      const close = sql.indexOf(dollar[0], i + dollar[0].length);
      cur += sql.slice(i, close + dollar[0].length);
      i = close + dollar[0].length;
      continue;
    }
    if (ch === "'") {
      let j = i + 1;
      while (j < sql.length && !(sql[j] === "'" && sql[j + 1] !== "'")) j += sql[j] === "'" ? 2 : 1;
      cur += sql.slice(i, j + 1);
      i = j + 1;
      continue;
    }
    if (ch === ";") {
      if (cur.trim()) out.push(cur.trim());
      cur = "";
      i++;
      continue;
    }
    cur += ch;
    i++;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

async function freshDatabase(options: { splitFrom?: string; before?: string } = {}) {
  const db = new PGlite();
  await db.exec(SUPABASE_SHIM);
  for (const file of migrationFiles) {
    if (options.before && file >= options.before) break;
    if (options.splitFrom && file >= options.splitFrom) {
      // Like the Supabase SQL editor: one statement at a time, no temp tables surviving between them.
      for (const statement of splitStatements(readMigration(file))) {
        await db.exec("DISCARD TEMP");
        await db.exec(statement);
      }
    } else {
      await db.exec(readMigration(file));
    }
  }
  return db;
}

async function as<T>(db: PGlite, role: "anon" | "authenticated", userId: string | null, fn: () => Promise<T>) {
  await db.exec(`SET ROLE ${role}`);
  await db.query("SELECT set_config('request.jwt.claim.sub', $1, false)", [userId ?? ""]);
  try {
    return await fn();
  } finally {
    await db.exec("RESET ROLE");
  }
}

const count = async (db: PGlite, sql: string) => (await db.query<{ n: number }>(`SELECT count(*)::int AS n FROM (${sql}) q`)).rows[0]!.n;

describe("migrations, run in order from scratch", () => {
  let db: PGlite;
  beforeAll(async () => {
    db = await freshDatabase();
  });

  it("seed 35 approved duas and 97 for review, with no duplicate ayah + dua", async () => {
    expect(await count(db, "SELECT 1 FROM ayah_pairings WHERE status = 'approved'")).toBe(35);
    expect(await count(db, "SELECT 1 FROM ayah_pairings WHERE status = 'pending'")).toBe(97);
    expect(await count(db, "SELECT DISTINCT surah, ayah_number, md5(dua_text) FROM ayah_pairings")).toBe(132);
  });

  it("gives every feeling 12 ayat, each ayah used once", async () => {
    const { rows } = await db.query<{ emotion_category: string; n: number }>(
      "SELECT emotion_category, count(*)::int AS n FROM ayah_pairings GROUP BY 1 ORDER BY 1",
    );
    expect(rows.map((row) => row.emotion_category)).toEqual([...EMOTION_CATEGORIES].sort());
    for (const row of rows) expect(row).toMatchObject({ n: 12 });
    expect(await count(db, "SELECT DISTINCT surah, ayah_number FROM ayah_pairings")).toBe(132);
  });

  it("says where every new dua is quoted from", async () => {
    const { rows } = await db.query<{ surah: number; ayah_number: number; dua_verse_key: string | null; dua_text: string; tafsir_source: string }>(
      "SELECT surah, ayah_number, dua_verse_key, dua_text, tafsir_source FROM ayah_pairings WHERE status = 'pending'",
    );
    for (const row of rows) {
      expect(isValidAyahRef(row.dua_verse_key ?? "")).toBe(true);
      expect(row.dua_text.trim()).not.toBe("");
      expect(row.tafsir_source).toContain(`${row.surah}:`);
    }
    await expect(db.exec("UPDATE ayah_pairings SET dua_verse_key = '20:25–26' WHERE status = 'pending'")).rejects.toThrow(
      /ayah_pairings_dua_verse_key_format/,
    );
  });

  it("keeps the fasting person's “I am fasting” apart from the duas for anger (024)", async () => {
    const { rows } = await db.query<{ situation: string; feelings: string[] }>("SELECT situation, feelings FROM sunnah_duas WHERE id = '186'");
    expect(rows).toEqual([{ situation: "fasting", feelings: [] }]);
    expect(await count(db, "SELECT 1 FROM sunnah_duas WHERE 'anger' = ANY(feelings)")).toBe(2);
  });

  it("can re-run 012 onwards without changing anything", async () => {
    for (const file of migrationFiles.filter((f) => f >= "012")) await db.exec(readMigration(file));
    expect(await count(db, "SELECT 1 FROM ayah_pairings")).toBe(132);
    expect(await count(db, "SELECT 1 FROM sunnah_duas")).toBe(52);
  });

  it("gives every new user a profile row", async () => {
    await db.exec("INSERT INTO auth.users (id) VALUES ('00000000-0000-4000-8000-000000000001')");
    expect(await count(db, "SELECT 1 FROM profiles WHERE id = '00000000-0000-4000-8000-000000000001'")).toBe(1);
  });
});

describe("migrations sent one statement at a time (Supabase SQL editor)", () => {
  it("014 and 015 still apply", async () => {
    const db = await freshDatabase({ splitFrom: "014" });
    expect(await count(db, "SELECT 1 FROM ayah_pairings WHERE status = 'approved'")).toBe(35);
    expect(await count(db, "SELECT 1 FROM pg_proc WHERE proname = 'hidden_content_keys'")).toBe(1);
  });
});

describe("permissions", () => {
  const ADMIN = "00000000-0000-4000-8000-0000000000a1";
  const USER = "00000000-0000-4000-8000-0000000000b2";
  let db: PGlite;

  beforeAll(async () => {
    db = await freshDatabase();
    await db.exec(`INSERT INTO auth.users (id) VALUES ('${ADMIN}'), ('${USER}')`);
    await db.exec(`INSERT INTO admin_users (id) VALUES ('${ADMIN}')`);
    await db.exec("UPDATE ayah_pairings SET status = 'pending' WHERE id = (SELECT id FROM ayah_pairings WHERE status = 'approved' ORDER BY id LIMIT 1)");
  });

  it("users cannot make themselves premium", async () => {
    await expect(
      as(db, "authenticated", USER, () => db.query(`UPDATE profiles SET is_premium = true WHERE id = '${USER}'`)),
    ).rejects.toThrow(/permission denied/);
    for (const column of ["stripe_customer_id", "stripe_subscription_id", "subscription_status"]) {
      await expect(
        as(db, "authenticated", USER, () => db.query(`UPDATE profiles SET ${column} = 'x' WHERE id = '${USER}'`)),
      ).rejects.toThrow(/permission denied/);
    }
    // ...but they can see their own subscription details.
    const own = await as(db, "authenticated", USER, () => db.query("SELECT subscription_status, subscription_renews_at FROM profiles"));
    expect(own.rows).toHaveLength(1);
  });

  it("users can still change their theme and reciter", async () => {
    const result = await as(db, "authenticated", USER, () =>
      db.query(`UPDATE profiles SET theme_preference = 'aswad', reciter_id = 9 WHERE id = '${USER}'`),
    );
    expect(result.affectedRows).toBe(1);
  });

  it("free accounts are capped at 10 saves", async () => {
    await as(db, "authenticated", USER, async () => {
      const ids = (await db.query<{ id: string }>("SELECT id FROM ayah_pairings WHERE status = 'approved' LIMIT 11")).rows;
      for (const { id } of ids.slice(0, 10)) await db.query("INSERT INTO saved_items (user_id, pairing_id) VALUES ($1, $2)", [USER, id]);
      await expect(
        db.query("INSERT INTO saved_items (user_id, pairing_id) VALUES ($1, $2)", [USER, ids[10]!.id]),
      ).rejects.toThrow(/SAVE_LIMIT_REACHED/);
    });
  });

  it("visitors and non-admins see only approved duas and cannot review", async () => {
    expect(await as(db, "anon", null, () => count(db, "SELECT 1 FROM ayah_pairings"))).toBe(34);
    const updated = await as(db, "authenticated", USER, () => db.query("UPDATE ayah_pairings SET status = 'approved'"));
    expect(updated.affectedRows).toBe(0);
    await expect(
      as(db, "authenticated", USER, () => db.query("INSERT INTO content_reviews (content_key, status) VALUES ('name:1', 'hidden')")),
    ).rejects.toThrow(/row-level security/);
  });

  it("anyone can list approved content keys (025), but not reviewers' notes", async () => {
    await db.exec("INSERT INTO content_reviews (content_key, status, notes) VALUES ('story:bilal:0', 'approved', 'checked') ON CONFLICT DO NOTHING");
    const keys = await as(db, "anon", null, () => db.query<{ k: string }>("SELECT approved_content_keys() AS k"));
    expect(keys.rows.map((r) => r.k)).toContain("story:bilal:0");
    expect(await as(db, "anon", null, () => count(db, "SELECT notes FROM content_reviews"))).toBe(0);
  });

  it("admins see and review everything; the feed sees hidden keys only", async () => {
    expect(await as(db, "authenticated", ADMIN, () => count(db, "SELECT 1 FROM ayah_pairings"))).toBe(132);
    await as(db, "authenticated", ADMIN, () =>
      db.query("INSERT INTO content_reviews (content_key, status, notes) VALUES ('story:musa:3', 'hidden', 'check wording')"),
    );
    const keys = await as(db, "anon", null, () => db.query<{ k: string }>("SELECT * FROM hidden_content_keys() AS k"));
    expect(keys.rows.map((r) => r.k)).toEqual(["story:musa:3"]);
    expect(await as(db, "anon", null, () => count(db, "SELECT 1 FROM content_reviews"))).toBe(0);
  });

  it("each person sees and changes only their own duas", async () => {
    await as(db, "authenticated", USER, () => db.query("INSERT INTO personal_duas (user_id, text) VALUES ($1, 'ease for my exams')", [USER]));
    expect(await as(db, "authenticated", ADMIN, () => count(db, "SELECT 1 FROM personal_duas"))).toBe(0);
    const tampered = await as(db, "authenticated", ADMIN, () => db.query("UPDATE personal_duas SET answered_at = now()"));
    expect(tampered.affectedRows).toBe(0);
    await expect(
      as(db, "authenticated", ADMIN, () => db.query("INSERT INTO personal_duas (user_id, text) VALUES ($1, 'x')", [USER])),
    ).rejects.toThrow(/row-level security/);
    expect(await as(db, "authenticated", USER, () => count(db, "SELECT 1 FROM personal_duas"))).toBe(1);
    expect(await as(db, "anon", null, () => count(db, "SELECT 1 FROM personal_duas"))).toBe(0);
  });

  it("feedback can't be attributed to someone else", async () => {
    const pairing = (await db.query<{ id: string }>("SELECT id FROM ayah_pairings LIMIT 1")).rows[0]!.id;
    await expect(
      as(db, "anon", null, () =>
        db.query("INSERT INTO resonance_feedback (pairing_id, user_id, response) VALUES ($1, $2, true)", [pairing, USER]),
      ),
    ).rejects.toThrow(/row-level security/);
  });

  it("Sunnah duas stay hidden until an admin approves them, and their Arabic can't be edited", async () => {
    expect(await as(db, "anon", null, () => count(db, "SELECT 1 FROM sunnah_duas"))).toBe(0);
    expect(await as(db, "authenticated", USER, () => count(db, "SELECT 1 FROM sunnah_duas"))).toBe(0);
    expect(await as(db, "authenticated", ADMIN, () => count(db, "SELECT 1 FROM sunnah_duas"))).toBe(52);

    const byUser = await as(db, "authenticated", USER, () => db.query("UPDATE sunnah_duas SET status = 'approved'"));
    expect(byUser.affectedRows).toBe(0);
    await as(db, "authenticated", ADMIN, () => db.query("UPDATE sunnah_duas SET status = 'approved' WHERE id = '121'"));
    expect(await as(db, "anon", null, () => count(db, "SELECT 1 FROM sunnah_duas"))).toBe(1);

    await expect(as(db, "authenticated", ADMIN, () => db.query("UPDATE sunnah_duas SET arabic = 'x' WHERE id = '121'"))).rejects.toThrow(
      /permission denied/,
    );
    await expect(db.query("UPDATE sunnah_duas SET feelings = ARRAY['joy'] WHERE id = '121'")).rejects.toThrow(/check constraint/);
  });

  it("every Sunnah dua has a verified reference or is left for the reviewer", async () => {
    const { rows } = await db.query<{ id: string; source: string | null; source_url: string | null }>("SELECT id, source, source_url FROM sunnah_duas");
    expect(rows.filter((row) => !row.source_url).map((row) => row.id).sort()).toEqual(["120", "139", "159"]);
    expect(rows.filter((row) => !row.source).map((row) => row.id).sort()).toEqual(["139", "159"]);
    for (const row of rows.filter((r) => r.source_url)) expect(row.source_url).toMatch(/^https:\/\/sunnah\.com\/[a-z]+:\d+[a-z]?$/);
  });

  it("files every Sunnah dua under a situation the app knows (026)", async () => {
    const known = new Set<string>(SUNNAH_SITUATIONS.map((situation) => situation.slug));
    const { rows } = await db.query<{ situation: string }>("SELECT DISTINCT situation FROM sunnah_duas");
    expect(rows.filter((row) => !known.has(row.situation))).toEqual([]);
    expect(await count(db, "SELECT 1 FROM sunnah_duas WHERE situation IN ('waking', 'sleeping', 'travel', 'weather')")).toBe(7);
  });

  it("lets people set reminders only on their own duas, and only the known kinds (027)", async () => {
    const { rows } = await as(db, "authenticated", USER, () =>
      db.query<{ id: string }>("INSERT INTO personal_duas (user_id, text) VALUES ($1, 'a righteous spouse') RETURNING id", [USER]),
    );
    const id = rows[0]!.id;
    const byOther = await as(db, "authenticated", ADMIN, () => db.query("UPDATE personal_duas SET remind = 'friday' WHERE id = $1", [id]));
    expect(byOther.affectedRows).toBe(0);
    const byOwner = await as(db, "authenticated", USER, () => db.query("UPDATE personal_duas SET remind = 'friday' WHERE id = $1", [id]));
    expect(byOwner.affectedRows).toBe(1);
    await expect(
      as(db, "authenticated", USER, () => db.query("UPDATE personal_duas SET remind = 'hourly' WHERE id = $1", [id])),
    ).rejects.toThrow(/check constraint/);
  });

  it("push subscriptions are server-only", async () => {
    await db.query("INSERT INTO push_subscriptions (endpoint, p256dh, auth, timezone, user_id) VALUES ('https://push.example/1', 'k', 'a', 'Europe/London', $1)", [USER]);
    for (const [role, id] of [["anon", null], ["authenticated", USER]] as const) {
      await expect(as(db, role, id, () => db.query("SELECT * FROM push_subscriptions"))).rejects.toThrow(/permission denied/);
      await expect(
        as(db, role, id, () =>
          db.query("INSERT INTO push_subscriptions (endpoint, p256dh, auth, timezone) VALUES ('https://push.example/2', 'k', 'a', 'UTC')"),
        ),
      ).rejects.toThrow(/permission denied/);
    }
  });
});

describe("saving any content (019)", () => {
  const USER = "00000000-0000-4000-8000-0000000000c3";
  const OTHER = "00000000-0000-4000-8000-0000000000d4";
  let db: PGlite;
  let pairingIds: string[];
  const save = (key: string, user = USER) =>
    as(db, "authenticated", user, () => db.query("INSERT INTO saved_items (user_id, content_key) VALUES ($1, $2)", [user, key]));

  beforeAll(async () => {
    // Existing saves made before 019 must survive it.
    db = await freshDatabase({ before: "019" });
    await db.exec(`INSERT INTO auth.users (id) VALUES ('${USER}'), ('${OTHER}')`);
    pairingIds = (await db.query<{ id: string }>("SELECT id FROM ayah_pairings ORDER BY id")).rows.map((row) => row.id);
    await db.query("INSERT INTO saved_items (user_id, pairing_id) VALUES ($1, $2)", [USER, pairingIds[0]]);
    for (const file of migrationFiles.filter((f) => f >= "019")) await db.exec(readMigration(file));
  });

  it("labels existing saves with their pairing", async () => {
    const { rows } = await db.query<{ content_key: string }>("SELECT content_key FROM saved_items WHERE user_id = $1", [USER]);
    expect(rows).toEqual([{ content_key: `pairing:${pairingIds[0]}` }]);
  });

  it("saves ayat, adhkar, Names, story chapters and Sunnah duas", async () => {
    for (const key of ["ayah:2:255", "adhkar:hisn-77", "name:12", "story:yusuf:3", "sunnah:jk4"]) await save(key);
    expect(await count(db, `SELECT 1 FROM saved_items WHERE user_id = '${USER}' AND pairing_id IS NULL`)).toBe(5);
  });

  it("links pairing saves to the pairing, whichever column the app sends", async () => {
    await save(`pairing:${pairingIds[1]}`);
    const byKey = await db.query<{ pairing_id: string }>("SELECT pairing_id FROM saved_items WHERE content_key = $1", [`pairing:${pairingIds[1]}`]);
    expect(byKey.rows[0]!.pairing_id).toBe(pairingIds[1]);

    // Older app versions insert pairing_id only.
    await as(db, "authenticated", USER, () => db.query("INSERT INTO saved_items (user_id, pairing_id) VALUES ($1, $2)", [USER, pairingIds[2]]));
    expect(await count(db, `SELECT 1 FROM saved_items WHERE content_key = 'pairing:${pairingIds[2]}'`)).toBe(1);

    // Deleting a pairing still removes its saves.
    await db.query("DELETE FROM ayah_pairings WHERE id = $1", [pairingIds[2]]);
    expect(await count(db, `SELECT 1 FROM saved_items WHERE content_key = 'pairing:${pairingIds[2]}'`)).toBe(0);
  });

  it("rejects malformed labels, duplicates and other people's saves", async () => {
    await expect(save("ayah:two:255")).rejects.toThrow(/saved_items_content_key_format/);
    await expect(save("name:100")).rejects.toThrow(/saved_items_content_key_format/);
    await expect(save("pairing:00000000-0000-4000-8000-000000000999")).rejects.toThrow(/foreign key/);
    await expect(save("ayah:2:255")).rejects.toThrow(/duplicate key/);
    await expect(
      as(db, "authenticated", OTHER, () => db.query("INSERT INTO saved_items (user_id, content_key) VALUES ($1, 'name:1')", [USER])),
    ).rejects.toThrow(/row-level security/);
  });

  it("counts every kind of save towards the free cap", async () => {
    // 7 saves so far; 3 more reach the cap of 10.
    for (const key of ["ayah:1:1", "ayah:1:2", "adhkar:ayat-al-kursi"]) await save(key);
    await expect(save("name:2")).rejects.toThrow(/SAVE_LIMIT_REACHED/);
  });
});

describe("journaling on any ayah (023)", () => {
  const USER = "00000000-0000-4000-8000-0000000000e5";
  const OTHER = "00000000-0000-4000-8000-0000000000f6";
  let db: PGlite;
  let pairingIds: string[];
  const write = (key: string, content: string, user = USER) =>
    as(db, "authenticated", user, () =>
      db.query(
        `INSERT INTO journal_entries (user_id, content_key, content) VALUES ($1, $2, $3)
         ON CONFLICT (user_id, content_key) DO UPDATE SET content = EXCLUDED.content`,
        [user, key, content],
      ),
    );

  beforeAll(async () => {
    // Reflections written before 023 must survive it.
    db = await freshDatabase({ before: "023" });
    await db.exec(`INSERT INTO auth.users (id) VALUES ('${USER}'), ('${OTHER}')`);
    pairingIds = (await db.query<{ id: string }>("SELECT id FROM ayah_pairings ORDER BY id")).rows.map((row) => row.id);
    await db.query("INSERT INTO journal_entries (user_id, pairing_id, content) VALUES ($1, $2, 'Before 023')", [USER, pairingIds[0]]);
    for (const file of migrationFiles.filter((f) => f >= "023")) await db.exec(readMigration(file));
  });

  it("labels existing reflections with their pairing", async () => {
    const { rows } = await db.query<{ content_key: string }>("SELECT content_key FROM journal_entries WHERE user_id = $1", [USER]);
    expect(rows).toEqual([{ content_key: `pairing:${pairingIds[0]}` }]);
  });

  it("keeps one reflection per ayah, edited in place", async () => {
    await write("ayah:2:255", "First thoughts");
    await write("ayah:2:255", "Edited");
    const { rows } = await db.query<{ content: string; pairing_id: string | null }>(
      "SELECT content, pairing_id FROM journal_entries WHERE user_id = $1 AND content_key = 'ayah:2:255'",
      [USER],
    );
    expect(rows).toEqual([{ content: "Edited", pairing_id: null }]);
  });

  it("links pairing reflections to the pairing, whichever column the app sends", async () => {
    await write(`pairing:${pairingIds[1]}`, "By key");
    expect(await count(db, `SELECT 1 FROM journal_entries WHERE pairing_id = '${pairingIds[1]}'`)).toBe(1);

    // Older app versions upsert on pairing_id only.
    await as(db, "authenticated", USER, () =>
      db.query(
        `INSERT INTO journal_entries (user_id, pairing_id, content) VALUES ($1, $2, 'Old app')
         ON CONFLICT (user_id, pairing_id) DO UPDATE SET content = EXCLUDED.content`,
        [USER, pairingIds[0]],
      ),
    );
    const { rows } = await db.query<{ content: string }>("SELECT content FROM journal_entries WHERE content_key = $1", [`pairing:${pairingIds[0]}`]);
    expect(rows).toEqual([{ content: "Old app" }]);
  });

  it("rejects malformed keys and other people's journals", async () => {
    await expect(write("name:12", "Not an ayah")).rejects.toThrow(/journal_entries_content_key_format/);
    await expect(write("ayah:two:255", "Bad")).rejects.toThrow(/journal_entries_content_key_format/);
    await expect(
      as(db, "authenticated", OTHER, () =>
        db.query("INSERT INTO journal_entries (user_id, content_key, content) VALUES ($1, 'ayah:1:1', 'x')", [USER]),
      ),
    ).rejects.toThrow(/row-level security/);
    expect(await as(db, "authenticated", OTHER, () => count(db, "SELECT 1 FROM journal_entries"))).toBe(0);
  });

  it("can be re-run without changing anything", async () => {
    const before = await count(db, "SELECT 1 FROM journal_entries");
    await db.exec(readMigration("023_journal_any_ayah.sql"));
    expect(await count(db, "SELECT 1 FROM journal_entries")).toBe(before);
  });
});

describe("reminder schedule", () => {
  let db: PGlite;
  beforeAll(async () => {
    db = await freshDatabase();
    // Stand-ins for Supabase Vault and pg_net.
    await db.exec(`
      CREATE SCHEMA vault; CREATE TABLE vault.decrypted_secrets (name text, decrypted_secret text);
      CREATE SCHEMA net; CREATE TABLE net.calls (url text, headers jsonb);
      CREATE FUNCTION net.http_get(url text, params jsonb DEFAULT '{}', headers jsonb DEFAULT '{}', timeout_milliseconds int DEFAULT 1000)
        RETURNS bigint LANGUAGE sql AS $$ INSERT INTO net.calls VALUES (url, headers); SELECT 1::bigint $$;
    `);
  });

  it("does nothing until both values are set, then calls the app with the secret", async () => {
    await db.exec("SELECT private.send_reminders()");
    await db.exec("INSERT INTO vault.decrypted_secrets VALUES ('companion_cron_secret', 's3cret'), ('companion_site_url', 'http://plain.test')");
    await db.exec("SELECT private.send_reminders()");
    expect(await count(db, "SELECT 1 FROM net.calls")).toBe(0);
    await db.exec("UPDATE vault.decrypted_secrets SET decrypted_secret = 'https://app.test/' WHERE name = 'companion_site_url'");
    await db.exec("SELECT private.send_reminders()");
    const { rows } = await db.query("SELECT url, headers FROM net.calls");
    expect(rows).toEqual([{ url: "https://app.test/api/cron/reminders", headers: { Authorization: "Bearer s3cret" } }]);
  });

  it("can't be run by people using the app", async () => {
    for (const role of ["anon", "authenticated"] as const) {
      await expect(as(db, role, null, () => db.query("SELECT private.send_reminders()"))).rejects.toThrow(/permission denied/);
    }
  });
});

describe("deleting an account", () => {
  it("takes the person's saves, journal, duas and profile with it", async () => {
    const db = await freshDatabase();
    const id = "00000000-0000-4000-8000-0000000000aa";
    await db.query("INSERT INTO auth.users (id, email) VALUES ($1, 'gone@example.com')", [id]);
    await db.query("INSERT INTO public.profiles (id) VALUES ($1) ON CONFLICT DO NOTHING", [id]);
    await db.query("INSERT INTO personal_duas (user_id, text) VALUES ($1, 'x')", [id]);
    await db.query("INSERT INTO journal_entries (user_id, content_key, content) VALUES ($1, 'ayah:1:1', 'x')", [id]);
    await db.query("INSERT INTO saved_items (user_id, content_key) VALUES ($1, 'ayah:1:1')", [id]);
    await db.query("INSERT INTO resonance_feedback (pairing_id, user_id, response) SELECT id, $1, true FROM ayah_pairings LIMIT 1", [id]);
    // Feedback would block the deletion, which is why the app removes it first.
    await expect(db.query("DELETE FROM auth.users WHERE id = $1", [id])).rejects.toThrow(/resonance_feedback/);
    await db.query("DELETE FROM resonance_feedback WHERE user_id = $1", [id]);
    await db.query("DELETE FROM auth.users WHERE id = $1", [id]);
    for (const table of ["personal_duas", "journal_entries", "saved_items"]) {
      expect(await count(db, `SELECT 1 FROM ${table} WHERE user_id = '${id}'`)).toBe(0);
    }
    expect(await count(db, `SELECT 1 FROM public.profiles WHERE id = '${id}'`)).toBe(0);
  });
});
