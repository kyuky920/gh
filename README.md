# 광흥교회 모바일 웹앱

교회 전성도를 위한 모바일 우선 웹서비스입니다.

## 포함 기능

- 금주의 말씀 묵상
- 내 정보 등록
- 선교부/교육부 조건부 메뉴
- 2청년부 셀모임 안내
- 관리자 대시보드
- 관리자용 말씀/회원 관리

## 실행

```bash
npm install
npm run dev
```

## 환경변수

`.env.local` 예시:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://naodvxadqhraqtwhvjbz.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
ADMIN_SECRET=...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 배포

- GitHub 저장소를 Vercel에 연결
- 위 환경변수를 Vercel Project Settings에 등록
- `main` 푸시 시 자동 배포
