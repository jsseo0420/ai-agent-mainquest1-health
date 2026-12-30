-- Supabase 무료 프로젝트가 활동 부족으로 멈추지 않도록, 자동 작업이 6시간마다 읽는 표.
-- 개인정보 없이 고정된 한 줄만 있다. 사용자 데이터 표는 모두 anon 권한을 회수하므로 읽을 수 없어 따로 둔다.
-- "anon 권한은 회수한다"는 규칙의 유일한 예외다: 이 표는 누구나 읽기만 할 수 있고 추가·수정·삭제는 못 한다.
-- 읽는 코드: app/api/keepalive/route.ts (예약: vercel.json)

create table public.keepalive (
  -- id는 1만 허용해서 표에 한 줄만 있을 수 있게 한다
  id smallint primary key default 1 check (id = 1)
);

insert into public.keepalive (id) values (1);

alter table public.keepalive enable row level security;

-- 자동으로 붙는 권한을 모두 회수하고 비로그인 읽기만 허용한다.
revoke all on table public.keepalive from public, anon, authenticated;
grant select on table public.keepalive to anon;

create policy "keepalive: 비로그인 읽기"
  on public.keepalive for select to anon
  using (true);
