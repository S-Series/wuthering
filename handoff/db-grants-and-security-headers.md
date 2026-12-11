---
task: db-grants-and-security-headers
owner: claude
status: review
branch: fix/db-grants-and-security-headers
updated: 2026-12-11
---

# anon/authenticated DB 권한 회수 SQL + Vercel 보안 헤더

## Goal
(A) 게이트웨이(service_role)만 쓰는 public 테이블 8개와 트리거 함수에 남아 있는 `anon`/`authenticated` 권한을 회수하는 SQL을 작성한다(실행은 마스터). (B) 프론트 응답 전체에 기본 보안 헤더를 붙인다. CSP는 이번 범위가 아니다.

## Done
- (d6bcca00) `backend/gateway/sql/revoke_public_role_access.sql` 신규. 한 트랜잭션에서:
  - `users`, `memberships`, `character_data`, `event_logs`, `board_posts`, `board_comments`, `dev_analytics_daily`, `render_request_states`의 모든 테이블 권한을 `anon`, `authenticated`에서 회수.
  - `public.refresh_board_post_comment_count()` 실행 권한을 `public`, `anon`, `authenticated`에서 회수.
  - service_role 권한, RLS, 정책, 트리거는 건드리지 않는다. 재실행 가능.
- (d6bcca00) `backend/gateway/sql/verify_revoke_public_role_access.sql` 신규(읽기 전용): 남은 anon/authenticated 테이블 권한(기대: 0행), 컬럼 단위 권한(기대: 0행), service_role 권한·RLS 유지 확인, 함수 3개의 실행 권한, public 스키마에서 anon/authenticated가 실행 가능한 그 밖의 함수(참고용), 정책·트리거 목록.
- (d6bcca00) `backend/gateway/sql/revoke_public_role_access.test.cjs` 신규(정적 테스트).
- 레포의 다른 함수 확인: `increment_board_post_view(uuid)`(`board_posts.sql`)와 `merge_character_cloud_data(uuid,text,jsonb)`(`character_data_atomic_sync.sql`)는 이미 public/anon/authenticated에서 회수되어 있어 새 파일에 넣지 않았다. `refresh_board_post_comment_count()`만 `public`에서만 회수되어 있었다.
- 기존 DDL 파일(`board_posts.sql` 등)에는 anon/authenticated에 대한 grant가 없어서 수정하지 않았다.
- (959ec0c0) `frontend/vercel.json`: `routes` 맨 앞에 `{ "src": "/(.*)", "headers": {...}, "continue": true }` 추가. 헤더: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`. 기존 라우트는 순서·내용 그대로.
  - 방식 근거: Vercel 문서(vercel.com/docs/project-configuration/vercel-json)의 "Headers with routes" 예시가 `routes` 항목에 `headers`와 `"continue": true`를 쓰는 형태다(2026-12-11 문서 검색으로 확인).
  - Permissions-Policy: 프론트에서 camera/microphone/geolocation 사용처는 없다(grep). 실시간 OCR·게임 창 공유는 `getDisplayMedia`(`display-capture`)를 쓰고 `audio: false`이며, 이 정책은 `display-capture`를 제한하지 않는다.
- (959ec0c0) `frontend/tests/seo.test.mjs`: 라우트 시뮬레이터가 `continue` 규칙을 건너뛰도록 한 줄 추가(없으면 새 규칙이 모든 경로를 가로채 기존 테스트가 깨짐). 헤더 규칙 테스트 1개 추가.
- 테스트(2026-12-11, worktree):
  - `node --test backend/gateway/sql/`: 6 통과, 0 실패.
  - frontend `npm run build`: 통과(exit 0), 프리렌더 HTML 10개 생성. 빌드 중 `vite:dep-scan` 오류 로그(`src/pages/Card/Detail.tsx`의 `@/locales/buildTargets` import)가 출력되지만 빌드는 끝난다. 이 브랜치는 그 파일을 건드리지 않았다.
  - frontend `node --test tests/`: 124 통과, 0 실패. `npm run test:seo`: 6 통과.

## Next
- [ ] **SQL은 아직 DB에 적용하지 않았다.** 마스터가 Supabase SQL editor에서 `revoke_public_role_access.sql`을 실행하고, 이어서 `verify_revoke_public_role_access.sql`을 실행해 결과를 확인한다(앞의 두 쿼리는 0행이어야 한다). 실행 전에 verify 파일의 정책·트리거 출력을 한 번 받아 두고 실행 후와 비교한다.
- [ ] **헤더는 Vercel 배포 후에만 적용된다.** 프리뷰 배포에서 브라우저 개발자 도구(Network → 응답 헤더)로 `/`, `/card`, `/card/lily`, `/board`, `/dev/live-ocr`, `/assets/*.js`, 404 페이지, `/about.html`(308)에 네 헤더가 붙는지 확인한다. 실시간 OCR 화면 공유, Firebase 로그인 팝업, AdSense 광고가 그대로 동작하는지도 확인한다.
- [ ] 새 테이블을 만들 때마다 Supabase 기본 권한 때문에 anon/authenticated 권한이 다시 붙는다. 새 테이블 DDL을 추가하면 회수 SQL(또는 해당 DDL)에 같이 넣어야 한다. `alter default privileges`로 막는 방법은 이번에 넣지 않았다(결정 필요).
- [ ] 새로 설치하는 경우 `board_posts.sql` 등 DDL 실행 뒤 `revoke_public_role_access.sql`도 실행해야 한다.

## Blockers
없음.

## Notes
- 검증하지 못한 것: SQL을 어떤 DB에도 실행하지 않았으므로 문법·동작은 실제 DB에서 확인되지 않았다(정적 테스트와 육안 검토만). 헤더는 실제 Vercel 배포에서 확인하지 않았다(로컬 테스트는 vercel.json 내용과 라우팅 시뮬레이션만 본다).
- `revoke_public_role_access.sql`은 나열된 테이블·함수 중 하나라도 없으면 전체가 실패하고 아무것도 바뀌지 않는다. `users`, `memberships`, `character_data`, `event_logs`의 DDL은 레포에 없다.
- 트리거 함수의 EXECUTE 권한은 트리거를 만들 때만 검사되므로(PostgreSQL 동작), 회수 후에도 `board_comments_refresh_count` 트리거는 계속 동작한다. 추측이 아니라 PostgreSQL 문서 기준이지만 이 DB에서 직접 확인하지는 않았다.
- 테이블에 딸린 시퀀스 권한은 회수하지 않았다. 레포 DDL의 테이블은 uuid/text/date 키를 쓴다. `event_logs` 등 레포에 DDL이 없는 테이블의 키 형식은 확인하지 못했다.
- `X-Frame-Options: SAMEORIGIN` 때문에 다른 사이트가 wuwa.dev를 iframe으로 넣을 수 없게 된다. 그런 사용처가 있는지는 레포에서 확인할 수 없었다.
- 지시 범위 밖에서 판단한 것: verify 파일에 컬럼 단위 권한과 "그 밖의 실행 가능 함수" 참고 쿼리 추가, 회수 SQL에 `lock_timeout`/`statement_timeout` 설정(`character_data_atomic_sync.sql`과 같은 방식), `seo.test.mjs` 시뮬레이터 수정.
- `fix/vercel-json` 브랜치(owner master, review)가 `frontend/vercel.json`을 수정하지만, 현재 develop의 vercel.json은 이미 유효한 JSON이고 `fix/vercel-json-on-sync`와 내용이 같다.
