-- 운동 질문 챗봇(/chat) 답변에 남긴 👍/👎.
-- 로그인한 사람만 자기 의견을 남기고 볼 수 있다. 운영자는 SQL Editor에서 모아 본다(대시보드는 RLS를 우회).
-- 질문·답은 품질 확인용으로만 쓰며, 계정을 지우면 함께 지워진다(on delete cascade).

create table public.chat_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  question text not null check (char_length(question) between 1 and 200),
  answer text not null check (char_length(answer) <= 4000),
  -- 답에 붙은 출처 칩 [{ n, title, section, href }]
  sources jsonb not null default '[]'::jsonb check (jsonb_typeof(sources) = 'array'),
  rating smallint not null check (rating in (1, -1)),
  created_at timestamptz not null default now()
);

create index chat_feedback_user_created_idx on public.chat_feedback (user_id, created_at desc);

alter table public.chat_feedback enable row level security;

-- 비로그인(anon)은 접근하지 못하게 권한을 회수한다.
revoke all on table public.chat_feedback from anon;

-- 남기기·조회만 (수정·삭제할 일이 없으므로 정책을 두지 않는다)
create policy "chat_feedback: 본인 추가"
  on public.chat_feedback for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "chat_feedback: 본인 조회"
  on public.chat_feedback for select to authenticated
  using ((select auth.uid()) = user_id);

-- 운영자용 예시 (SQL Editor에서 실행):
-- select created_at, rating, question, answer from public.chat_feedback order by created_at desc limit 50;
