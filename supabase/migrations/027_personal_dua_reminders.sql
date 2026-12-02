-- Reminders on "My duas": each dua can ask for a gentle nudge every morning, every evening, or on Friday
-- afternoons. They go to the devices where the user has turned on notifications while signed in
-- (push_subscriptions.user_id), at that device's local time. The notification never contains the dua's text.
-- Safe to re-run.

ALTER TABLE public.personal_duas
  ADD COLUMN IF NOT EXISTS remind TEXT CHECK (remind IS NULL OR remind IN ('morning', 'evening', 'friday')),
  -- Local date the last reminder for this dua went out, so it is sent at most once a day.
  ADD COLUMN IF NOT EXISTS last_reminded DATE;

CREATE INDEX IF NOT EXISTS idx_personal_duas_remind
  ON public.personal_duas (user_id)
  WHERE remind IS NOT NULL AND answered_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user
  ON public.push_subscriptions (user_id)
  WHERE user_id IS NOT NULL;
