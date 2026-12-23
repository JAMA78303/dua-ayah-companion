-- Runs the reminder job from Supabase every hour (pg_cron + pg_net) instead of Vercel Cron, whose free plan
-- only allows daily jobs. The app's address and CRON_SECRET are read from Vault, so no secret is stored here:
-- see "Reminders" in SETUP.md for the two values to add. Until both exist, the job quietly does nothing.
-- Safe to re-run.

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.send_reminders()
RETURNS void
LANGUAGE plpgsql
SET search_path = ''
AS $fn$
DECLARE
  site text;
  secret text;
BEGIN
  SELECT rtrim(decrypted_secret, '/') INTO site FROM vault.decrypted_secrets WHERE name = 'companion_site_url';
  SELECT decrypted_secret INTO secret FROM vault.decrypted_secrets WHERE name = 'companion_cron_secret';
  -- https only: the secret must never travel in the clear.
  IF site IS NULL OR secret IS NULL OR site NOT LIKE 'https://%' THEN
    RETURN;
  END IF;
  PERFORM net.http_get(
    url := site || '/api/cron/reminders',
    headers := jsonb_build_object('Authorization', 'Bearer ' || secret),
    timeout_milliseconds := 60000
  );
END
$fn$;

REVOKE ALL ON FUNCTION private.send_reminders() FROM PUBLIC, anon, authenticated;

-- The extensions exist on Supabase but not in the test database, so only schedule where they do.
DO $do$
BEGIN
  IF (SELECT count(*) FROM pg_available_extensions WHERE name IN ('pg_cron', 'pg_net')) = 2 THEN
    CREATE EXTENSION IF NOT EXISTS pg_cron;
    CREATE EXTENSION IF NOT EXISTS pg_net;
    -- Scheduling under the same name again replaces the job.
    PERFORM cron.schedule('companion-reminders', '0 * * * *', 'SELECT private.send_reminders()');
  END IF;
END
$do$;
