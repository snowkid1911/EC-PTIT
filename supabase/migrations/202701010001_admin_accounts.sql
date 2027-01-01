-- Danh sách tài khoản cho quản trị viên, gồm cả tài khoản mới đăng ký.
create or replace function public.ec_accounts_v1(page_offset integer default 0)
returns table (email text, display_name text, account_role text, created_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.user_roles as r
    where r.user_id = auth.uid() and r.role in ('admin', 'super_admin')
  ) then
    raise exception 'Không có quyền xem tài khoản' using errcode = '42501';
  end if;

  return query
  select u.email::text,
         coalesce(p.display_name, u.raw_user_meta_data ->> 'full_name')::text,
         coalesce(r.role::text, 'student'),
         u.created_at
  from auth.users as u
  left join public.profiles as p on p.user_id = u.id
  left join public.user_roles as r on r.user_id = u.id
  order by u.created_at desc, u.id
  limit 51 offset greatest(page_offset, 0);
end;
$$;

revoke all on function public.ec_accounts_v1(integer) from public, anon;
grant execute on function public.ec_accounts_v1(integer) to authenticated;
