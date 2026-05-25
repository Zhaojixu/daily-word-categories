create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Replace these placeholders before running in the Supabase SQL editor.
-- The Authorization value should be a Supabase service role key.
select cron.unschedule(jobid)
from cron.job
where jobname = 'generate-daily-word-categories-puzzle';

select cron.schedule(
  'generate-daily-word-categories-puzzle',
  -- Supabase cron is UTC. 22:00 UTC equals 06:00 Asia/Shanghai.
  '0 22 * * *',
  $$
  select net.http_post(
    url := 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/generate-daily-puzzle',
    headers := jsonb_build_object(
      'Authorization', 'Bearer YOUR_SERVICE_ROLE_KEY',
      'Content-Type', 'application/json'
    ),
    body := jsonb_build_object('date', (now() at time zone 'Asia/Shanghai')::date)
  );
  $$
);
