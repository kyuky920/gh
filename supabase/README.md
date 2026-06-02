# Supabase 초기 적용 가이드

## 포함 파일

- `schema.sql`: 신규 프로젝트에 바로 적용할 초기 스키마

## 적용 방법

### 방법 1. Supabase SQL Editor
1. Supabase에서 새 프로젝트 생성
2. `SQL Editor` 열기
3. [schema.sql](/Users/kiwook.shim/Development/gh/supabase/schema.sql:1) 전체 붙여넣기
4. 실행

### 방법 2. Supabase CLI
```bash
supabase link --project-ref <new-project-ref>
supabase db push
```

현재 저장소에는 마이그레이션 파일 대신 단일 `schema.sql`로 먼저 정리해 두었습니다. 원하면 다음 단계에서 `supabase/migrations/0001_init.sql` 형태로 분리할 수 있습니다.

## 생성되는 주요 테이블

- `departments`
- `members`
- `member_devices`
- `member_admin_roles`
- `sermons`
- `daily_devotions`
- `bible_reading_plans`
- `bible_reading_plan_entries`
- `bible_reading_checks`
- `department_attendance_sessions`
- `department_attendance_records`
- `mission_votes`
- `mission_vote_options`
- `mission_vote_responses`
- `mission_dues`
- `cell_groups`
- `cell_group_members`
- `cell_sessions`
- `cell_session_notes`

## 기본 설계 원칙

- 공용 콘텐츠인 부서 목록과 공개된 말씀 데이터만 직접 읽을 수 있게 구성
- 회원, 출석, 투표, 회비, 셀 운영 데이터는 직접 공개하지 않음
- 관리자/임원/교사 기능은 이후 Vercel API에서 `service_role`로 처리하는 전제
- 교육부서/선교부서 목록은 초기 데이터로 자동 입력

## 다음 작업 추천

1. 새 Supabase 프로젝트 생성
2. `schema.sql` 적용
3. 프로젝트 URL / anon key / service role key 발급
4. Vercel 환경변수 연결
5. Next.js API 구현 시작

