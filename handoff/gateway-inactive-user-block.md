---
task: gateway-inactive-user-block
owner: claude
status: review
branch: fix/gateway-inactive-user-block
updated: 2026-12-11
---

# 정지 계정의 렌더·클라우드 동기화 차단

## Goal
`users.status`가 `active`가 아닌 계정은 지금까지 게시판 라우트에서만 막혔다. 같은 검사를 카드 렌더(`POST /api/render/card`)와 캐릭터 클라우드 동기화(`GET/PUT /api/character-data`)에도 적용한다. 클라우드 동기화의 멤버십 검사는 이번 범위가 아니다(마스터 결정: 나중에).

## Done
- (ce722f13) `backend/gateway/src/services/supabaseUsers.ts`: `getActiveSupabaseUser(req)`, `InactiveUserError`, `isActiveUser(user)` 추가. `isMembershipUser`도 `isActiveUser`를 쓰도록 변경(동작 동일).
- (ce722f13) `routes/board.ts`: 로컬 `getActiveUser` 삭제, 공용 `getActiveSupabaseUser` 사용. 응답은 그대로(정지 계정 포함 401 `{ error: "unauthorized" }`).
- (ce722f13) `routes/characterData.ts`: GET/PUT 모두 `resolveActiveUser` 경유. 미인증 401 `{ error: "unauthorized" }`, 정지 계정 403 `{ error: "account inactive" }`.
- (ce722f13) `routes/render.ts` `POST /api/render/card`: Firebase 인증 직후, 캐시 조회·락·업스트림 전에 계정 상태 확인. 정지 계정 403 `{ error: "account inactive" }` + `safeLogEvent`(statusCode 403, userId 포함). 유저 조회 자체가 실패하면 503 `{ error: "account check failed" }`. `GET /api/render/card/status`는 변경 없음.
- (ce722f13) `routes/inactiveUser.test.ts` 추가, `package.json`의 `test:security`에 연결. 새 패키지 없음.
- 테스트(2026-12-11, worktree `backend/gateway`):
  - `npx tsc --noEmit` 통과 (exit 0)
  - `npm run test:security` 통과 (4개 PASS, 새 테스트 포함)
  - `npm run test:board` 통과 (2개 PASS)
  - `npm run test:traffic` 통과 (5개 PASS)
  - `test:redis`, `test:analytics`, `*:live`는 실행하지 않음

## Next
- [ ] 마스터: 리뷰 후 develop에 merge.
- [ ] 프론트 `frontend/src/api/characterCloudSync.api.ts`는 모든 403을 "membership" 메시지로 바꾼다. 정지 계정은 지금 잘못된 안내를 보게 된다. 이번 작업에서는 바꾸지 않았다. 응답 본문의 `error: "account inactive"`로 구분할 수 있다.
- [ ] 렌더 쪽 프론트가 403 `account inactive` / 503 `account check failed`를 어떻게 표시하는지 확인하지 않았다.
- [ ] `feat/devlog-feedback` 브랜치가 `routes/characterData.ts`에 `PUT /api/character-data/selected`를 추가한다(그 브랜치에서는 `getRequiredSupabaseUser` 사용). 두 브랜치를 합칠 때 이 라우트도 `resolveActiveUser`로 바꿔야 정지 계정이 막힌다. import 줄에서 merge 충돌이 날 수 있다(추측: 충돌 범위는 import와 인증 블록 정도).

## Blockers
없음. 다만 아래 Notes의 503 동작은 마스터 확인이 필요하다.

## Notes
- 렌더는 이전에 Supabase 조회가 실패해도 동작했다(`getOptionalSupabaseUserId`가 오류를 삼킴). 이제는 유저 조회가 실패하면 503으로 거절한다(fail-closed). DB 장애 중에도 렌더를 허용하려면 `render.ts`의 해당 catch에서 통과시키도록 바꾸면 된다.
- 렌더 요청당 유저 조회는 1회다. `getRequiredSupabaseUser`가 요청 단위로 캐시되어 쿨다운 계산(`getRenderCooldownMs`)이 재사용한다. 단, 이전에는 텔레메트리용 id가 60초 캐시(`telemetryIdentities`)였으므로 캐시 HIT 요청에서도 이제 매번 `users` 조회 1회가 생긴다.
- 정지 계정도 `GET /api/render/card/status`는 그대로 200을 받는다.
- 게시판은 정지 계정에 여전히 401을 준다(기존 응답 유지 요청). 403으로 통일하려면 `board.ts`의 catch에서 `InactiveUserError`를 구분하면 된다.
