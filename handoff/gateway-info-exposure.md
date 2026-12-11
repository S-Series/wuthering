---
task: gateway-info-exposure
owner: claude
status: review
branch: fix/gateway-info-exposure
updated: 2026-12-11
---

# 게이트웨이 응답의 내부 정보 노출 제거

## Goal
게이트웨이가 브라우저에 내부 업스트림 주소, 업스트림 응답 본문, 원본 오류 문자열을 내보내지 않게 한다. 로그 IP 해시 솔트의 하드코딩 기본값도 없앤다. CORS 처리는 이번 범위가 아니다(결정 대기).

## Done
- (06d72807) `lib/logEvent.ts`: `"dev-log-secret"` 기본값 삭제. `LOG_SECRET` → `SUPABASE_LOG_SECRET` 순으로 읽고, 둘 다 없으면 `ip_hash`를 null로 기록한다. `config/env.ts` `validateEnv`: 둘 다 없으면 시작 실패. `docs/SPEC.md` 환경변수 목록에 필수로 기재.
- (d856d90b) `routes/ocr.ts`: 504 응답의 `detail`, 502 응답의 `upstreamBody` 제거(`error`, `upstreamStatus`는 유지), `req.log.warn`으로 기록.
- (d856d90b) `services/renderUpstream.ts` / `routes/render.ts`: 실패 body에서 `detail`, `upstreamBody` 제거. 원본은 `RenderUpstreamFailure.detail`(클라이언트로 안 나감)에 담아 `render.ts`가 `req.log.warn`으로 기록.
- (d856d90b) `routes/ocrBatch.ts`: 업스트림이 2xx가 아니면 본문을 그대로 넘기지 않고 `{ error: "OCR upstream error", upstreamStatus }`만 반환. 상태 코드는 업스트림 값 그대로. 본문은 `req.log.warn`.
- (86e1dc40) `/health`, `/health/ocr`, `/health/render`, `/api/ocr/wake`를 `server.ts`에서 `routes/health.ts`(`registerHealthRoutes`)로 옮김. 응답에서 `upstream` URL, `detail`, wake의 `result`(업스트림 본문) 제거. `ok`/`lang`/`status`/`error`는 유지. 제거한 내용은 `req.log.warn`. `/health/render` 업스트림 호출에 5초 타임아웃 추가.
- (86e1dc40) `server.ts` `/api/youtube/latest`: 오류 응답의 `body`(업스트림 본문 400자) 제거, `req.log.warn`으로 기록.
- (86e1dc40) `frontend/src/api/ocr.api.helper.ts`: `OcrHealthItem`, `OcrWakeResponse` 타입에서 제거된 필드(`upstream`, `detail`, `result`) 삭제. 런타임에서 이 필드를 읽는 코드는 없었다(grep 확인: `OcrServerWatcher`는 `health.ok`만 사용, `ocr.api.ts`·`ocr.batch.ts`·`render.api.ts`는 오류 본문을 통째로 메시지에 붙이거나 `error`만 읽음).
- (86e1dc40) `routes/health.test.ts` 추가, `package.json` `test:security`에 연결. `ocr.test.ts`, `ocrBatch.test.ts`, `security.test.ts`에 응답 본문 검증 추가. 새 패키지 없음.
- 테스트(2026-12-11, worktree):
  - gateway `npx tsc --noEmit` 통과 (exit 0)
  - `npm run test:security` 통과 (4개 PASS)
  - `npm run test:board` 통과 (2개 PASS)
  - `npm run test:traffic` 통과 (5개 PASS)
  - frontend `npx tsc -p tsconfig.app.json --noEmit`: 오류 22개, 이 브랜치 변경 전후 동일(기존 오류). 파일: `EchoEditor.tsx`, `EchoInventoryBoard.tsx`, `echoOptions.helpers.tsx`, `ProfileEdit.tsx`, `BoardComments.tsx`, `BoardDetail.tsx`, `makeEchoRuntime.ts`, `seasonUtils.ts`. `ocr.api.helper.ts` 관련 오류 없음.
  - `test:redis`, `test:analytics`, `*:live`, 프론트 테스트는 실행하지 않음

## Next
- [ ] 마스터: 리뷰 후 develop에 merge. 배포 전에 게이트웨이 환경에 `LOG_SECRET` 또는 `SUPABASE_LOG_SECRET`이 있는지 확인(없으면 시작 실패).
- [ ] `fix/gateway-inactive-user-block`과 같이 합칠 때 `backend/gateway/package.json`의 `test:security` 줄과 `routes/render.ts`에서 충돌이 날 수 있다. 두 테스트 파일(`inactiveUser.test.ts`, `health.test.ts`)을 모두 스크립트에 남기면 된다.
- [ ] 로컬 `.env`에 로그 시크릿이 없으면 `npm start`가 실패한다. 로컬 개발용 값 추가 필요.

## Blockers
없음.

## Notes
- 배포 환경에는 현재 `SUPABASE_LOG_SECRET`이 설정되어 있어 시작 검사는 통과한다(코디네이터 전달 내용, 이 세션에서 직접 확인하지 않음).
- 시크릿을 읽는 연산자가 `??`에서 `||`로 바뀌었다. `LOG_SECRET`이 빈 문자열이면 이전에는 빈 솔트를 썼고, 지금은 `SUPABASE_LOG_SECRET`으로 넘어간다. 값이 정상적으로 설정된 환경에서는 `ip_hash` 결과가 이전과 같다.
- 지시 범위 밖에서 판단한 것:
  - 헬스 라우트를 `routes/health.ts`로 분리(`server.ts`는 import 시 서버를 띄워서 테스트할 수 없었음).
  - `/api/ocr/wake`의 `result`와 `/api/youtube/latest`의 `body`도 업스트림 본문이라 같이 제거.
  - `/api/ocr/batch`는 지시에 적힌 `detail`/`upstreamBody` 필드가 원래 없었고, 대신 업스트림 오류 본문을 그대로 전달하고 있어 그 부분을 막음. OCR 서버의 400 `detail`(입력 검증 메시지)도 이제 프론트에 안 보인다.
  - 솔트가 없을 때 `safeLogEvent`가 예외를 던지지 않고 `ip_hash`만 null로 둠(테스트·스크립트가 env 없이도 돌도록).
- CORS 설정은 건드리지 않았다.
- 프론트 `ocr.batch.ts`는 오류 시 응답 본문 앞 250자를 사용자 메시지에 붙인다. 이제 `{"error":"OCR upstream error","upstreamStatus":N}`이 붙는다.
