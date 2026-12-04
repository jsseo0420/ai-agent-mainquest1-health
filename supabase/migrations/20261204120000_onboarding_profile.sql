-- 첫 방문 온보딩 답변을 계정에도 저장한다.
-- 온보딩에서 묻는 키·몸무게·성별·체형·운동 경험과 "내 헬스장"(이름 + 없는 기구 목록)을
-- 로그인한 사용자는 profiles 행에 두어 기기를 바꿔도 이어지게 한다. 로그인 전에는 localStorage에만 있다.
--
-- profiles는 이미 RLS가 켜져 있고 "본인 조회·본인 수정" 정책이 있어 새 정책은 필요 없다.
-- 계정을 지우면 profiles 행도 on delete cascade로 함께 지워진다.
--
-- 헬스장 기구는 "있는 기구" 대신 "없는 기구"(gym_missing)를 저장한다.
-- 도감에 운동이 새로 추가되면 따로 고르지 않아도 내 헬스장에 있는 것으로 보기 위해서다.

alter table public.profiles
  add column height_cm numeric(4, 1) check (height_cm between 100 and 250),
  add column weight_kg numeric(4, 1) check (weight_kg between 20 and 300),
  add column sex text check (sex in ('M', 'F')),
  add column body_type text check (body_type in ('slim', 'average', 'muscular', 'chubby')),
  add column experience text check (experience in ('beginner', 'experienced')),
  add column gym_name text check (char_length(trim(gym_name)) between 1 and 30),
  add column gym_missing text[] not null default '{}'
    check (
      cardinality(gym_missing) <= 200
      and array_to_string(gym_missing, ',') ~ '^[a-z0-9,-]*$'
    );
