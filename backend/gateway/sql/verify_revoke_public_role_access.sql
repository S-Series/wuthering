-- Read-only catalog inspection, not an API/integration test.
-- Run after revoke_public_role_access.sql. Capture the policy/trigger output
-- before and after the patch as well; it must match.
begin read only;

-- Expected: zero rows. Each row is a table privilege anon/authenticated still holds
-- (directly or through PUBLIC / an inherited role).
with targets(table_name) as (
  values ('users'), ('memberships'), ('character_data'), ('event_logs'),
         ('board_posts'), ('board_comments'),
         ('dev_analytics_daily'), ('render_request_states')
), privileges(privilege) as (
  values ('SELECT'), ('INSERT'), ('UPDATE'), ('DELETE'),
         ('TRUNCATE'), ('REFERENCES'), ('TRIGGER')
)
select r.rolname as role_name, t.table_name, p.privilege
from targets t
join pg_namespace n on n.nspname = 'public'
join pg_class c on c.relnamespace = n.oid and c.relname = t.table_name
  and c.relkind in ('r', 'p')
join pg_roles r on r.rolname in ('anon', 'authenticated')
cross join privileges p
where has_table_privilege(r.oid, c.oid, p.privilege)
order by 1, 2, 3;

-- Expected: zero rows. Column-level grants are not removed by a table-level revoke.
select grantee, table_name, column_name, privilege_type
from information_schema.column_privileges
where table_schema = 'public'
  and grantee in ('anon', 'authenticated', 'PUBLIC')
  and table_name in ('users', 'memberships', 'character_data', 'event_logs',
                     'board_posts', 'board_comments',
                     'dev_analytics_daily', 'render_request_states')
order by 1, 2, 3, 4;

-- Eight rows expected: table_exists=true, rls_enabled=true, and service_role keeps
-- the access it had before the patch (this file's patch does not change it).
with targets(table_name) as (
  values ('users'), ('memberships'), ('character_data'), ('event_logs'),
         ('board_posts'), ('board_comments'),
         ('dev_analytics_daily'), ('render_request_states')
)
select t.table_name, c.oid is not null as table_exists,
       c.relrowsecurity as rls_enabled,
       has_table_privilege(r.oid, c.oid, 'SELECT') as service_role_select,
       has_table_privilege(r.oid, c.oid, 'INSERT') as service_role_insert,
       has_table_privilege(r.oid, c.oid, 'UPDATE') as service_role_update
from targets t
left join pg_namespace n on n.nspname = 'public'
left join pg_class c on c.relnamespace = n.oid and c.relname = t.table_name
  and c.relkind in ('r', 'p')
left join pg_roles r on r.rolname = 'service_role'
order by t.table_name;

-- Three rows expected: function_exists=true and anon/authenticated/public execute=false.
-- service_role must stay true for the two RPCs the gateway calls.
with targets(signature, gateway_rpc) as (
  values ('public.refresh_board_post_comment_count()', false),
         ('public.increment_board_post_view(uuid)', true),
         ('public.merge_character_cloud_data(uuid,text,jsonb)', true)
)
select t.signature, p.oid is not null as function_exists, t.gateway_rpc,
       p.prosecdef as security_definer,
       has_function_privilege((select oid from pg_roles where rolname = 'service_role'), p.oid, 'EXECUTE') as service_role_execute,
       has_function_privilege((select oid from pg_roles where rolname = 'anon'), p.oid, 'EXECUTE') as anon_execute,
       has_function_privilege((select oid from pg_roles where rolname = 'authenticated'), p.oid, 'EXECUTE') as authenticated_execute,
       case when p.oid is null then null else exists (
         select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
         where a.grantee = 0 and a.privilege_type = 'EXECUTE'
       ) end as public_execute
from targets t
left join pg_proc p on p.oid = to_regprocedure(t.signature)::oid
order by t.signature;

-- Informational: other functions in public that anon/authenticated can still execute.
-- Functions owned by extensions are excluded. Review each row; none is expected for
-- functions defined in this repository.
select p.oid::regprocedure as function_signature, p.prosecdef as security_definer,
       has_function_privilege((select oid from pg_roles where rolname = 'anon'), p.oid, 'EXECUTE') as anon_execute,
       has_function_privilege((select oid from pg_roles where rolname = 'authenticated'), p.oid, 'EXECUTE') as authenticated_execute
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and not exists (
    select 1 from pg_depend d
    where d.classid = 'pg_proc'::regclass and d.objid = p.oid and d.deptype = 'e'
  )
  and (has_function_privilege((select oid from pg_roles where rolname = 'anon'), p.oid, 'EXECUTE')
    or has_function_privilege((select oid from pg_roles where rolname = 'authenticated'), p.oid, 'EXECUTE'))
order by 1;

-- Policies are not created or changed by the patch; output must match the capture taken before it.
select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies where schemaname = 'public'
  and tablename in ('users', 'memberships', 'character_data', 'event_logs',
                    'board_posts', 'board_comments',
                    'dev_analytics_daily', 'render_request_states')
order by tablename, policyname;

-- Expect board_comments_refresh_count, tgenabled='O'; do not execute it.
select c.relname as table_name, t.tgname, t.tgenabled, pg_get_triggerdef(t.oid) as trigger_definition
from pg_trigger t join pg_class c on c.oid = t.tgrelid
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relname = 'board_comments' and not t.tgisinternal
order by t.tgname;

commit;
