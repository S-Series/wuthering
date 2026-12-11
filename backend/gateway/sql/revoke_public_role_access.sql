-- Existing and fresh installations: run as the table owner / an authorized
-- administrator (Supabase SQL editor). Agents and CI must not run this file.
-- Idempotent: revoking a privilege that is not held is a no-op, so it is safe to re-run.
-- Why: Supabase default privileges grant anon/authenticated access to every new
-- table and function in public. These tables are reached only through the gateway
-- (service_role), so browser-facing roles need no privileges on them.
-- Preserves service_role grants, RLS, policies and triggers. The trigger keeps
-- firing: EXECUTE on a trigger function is checked when the trigger is created.
-- Fails as a whole (nothing changes) if any listed table or function is missing.
begin;
set local lock_timeout = '3s';
set local statement_timeout = '30s';

revoke all privileges on table
  public.users,
  public.memberships,
  public.character_data,
  public.event_logs,
  public.board_posts,
  public.board_comments,
  public.dev_analytics_daily,
  public.render_request_states
from anon, authenticated;

revoke all on function public.refresh_board_post_comment_count() from public, anon, authenticated;

commit;
