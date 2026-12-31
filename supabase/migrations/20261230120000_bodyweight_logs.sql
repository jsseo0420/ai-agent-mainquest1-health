-- 맨몸 운동(푸시업, 플랭크 등)을 기록할 수 있게 workout_logs의 무게에 0을 허용한다.
-- 0은 "무게 없이 맨몸으로 했다"는 뜻이다. 음수는 계속 막는다.
-- 조건을 넓히기만 하므로 이미 저장된 기록은 바뀌지 않는다.

alter table public.workout_logs
  drop constraint workout_logs_weight_kg_check,
  add constraint workout_logs_weight_kg_check check (weight_kg >= 0);
