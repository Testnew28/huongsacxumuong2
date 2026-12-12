-- Anonymous, aggregate-only traffic analytics. Requires supabase/schema.sql (notably public.is_admin()).
-- Server retention is intentionally unbounded so lifetime totals remain available. Visitor UUIDs are client-provided pseudonyms, not authentication; a caller can rotate UUIDs and bypass the per-UUID daily cap.
create table if not exists public.traffic_daily (
  day date not null,
  path text not null,
  pageviews bigint not null default 0,
  primary key (day, path)
);
create table if not exists public.traffic_daily_visitors (
  day date not null,
  path text not null,
  visitor_id uuid not null,
  primary key (day, path, visitor_id)
);
create table if not exists public.traffic_daily_rate (
  day date not null,
  visitor_id uuid not null,
  hit_count integer not null default 0,
  primary key (day, visitor_id)
);
alter table public.traffic_daily enable row level security;
alter table public.traffic_daily_visitors enable row level security;
alter table public.traffic_daily_rate enable row level security;
revoke all on public.traffic_daily, public.traffic_daily_visitors, public.traffic_daily_rate from anon, authenticated;

drop function if exists public.track_page_view(uuid, text);
create function public.track_page_view(p_visitor_id uuid, p_path text)
returns void language plpgsql security definer set search_path = public
as $$
declare d date := (now() at time zone 'UTC')::date; clean_path text;
begin
  -- Limit accidental/repeated traffic to 200 hits per claimed UUID per UTC day; UUIDs are caller-controlled, not authenticated.
  if p_visitor_id is null or p_path is null or length(p_path) > 120
    or p_path !~ '^(/[a-zA-Z0-9_~%-]+)*$' then return; end if;
  insert into public.traffic_daily_rate(day, visitor_id, hit_count) values (d, p_visitor_id, 1)
    on conflict (day, visitor_id) do update set hit_count = traffic_daily_rate.hit_count + 1
    where traffic_daily_rate.hit_count < 200;
  if not found then return; end if;
  clean_path := coalesce(nullif(p_path, ''), '/');
  insert into public.traffic_daily(day, path, pageviews) values (d, clean_path, 1)
    on conflict (day, path) do update set pageviews = traffic_daily.pageviews + 1;
  insert into public.traffic_daily_visitors(day, path, visitor_id) values (d, clean_path, p_visitor_id) on conflict do nothing;
end; $$;
revoke all on function public.track_page_view(uuid, text) from public;
grant execute on function public.track_page_view(uuid, text) to anon, authenticated;

create or replace function public.get_traffic_summary()
returns table(pageviews bigint, unique_visitors bigint, pageviews_today bigint, unique_visitors_today bigint)
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'admin access required' using errcode = '42501'; end if;
  return query
    select coalesce((select sum(t.pageviews) from public.traffic_daily t), 0)::bigint,
      (select count(distinct v.visitor_id) from public.traffic_daily_visitors v),
      coalesce((select sum(t.pageviews) from public.traffic_daily t where t.day = (now() at time zone 'UTC')::date), 0)::bigint,
      (select count(distinct v.visitor_id) from public.traffic_daily_visitors v where v.day = (now() at time zone 'UTC')::date);
end; $$;
revoke all on function public.get_traffic_summary() from public, anon;
grant execute on function public.get_traffic_summary() to authenticated;