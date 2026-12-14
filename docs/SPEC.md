# SPEC — API·스펙 상세

규칙은 [`AGENTS.md`](../AGENTS.md)에 있고, 이 문서는 길어지는 API/데이터 스펙을 모아 둡니다.
코드를 바꿔 스펙이 달라지면 **같은 커밋에서 이 문서도 고칩니다.**

관련 문서: [게이트웨이 스케일링](../backend/gateway/SCALING.md) · [Redis 캐시](../backend/gateway/REDIS.md) · [빌드 타깃 데이터 정책](build-target-data-policy.md) · [보안 배포](security-hardening-deployment.md) · [OCR 서버](../backend/paddle%20OCR/README.md)

## 1. 요청 흐름

```
Browser ─▶ Gateway (Fastify, /api/*) ─┬─▶ OCR 서버 (FastAPI + PaddleOCR, HF Space)
                                      ├─▶ Imagemaker (FastAPI, /render/card)
                                      └─▶ Supabase / Redis / Firebase Admin
```

## 2. Gateway 엔드포인트 (`backend/gateway/src`)

| 메서드 | 경로 | 파일 | 설명 |
|---|---|---|---|
| GET | `/health` | routes/health.ts | 게이트웨이 헬스 |
| GET | `/health/ocr` | routes/health.ts | OCR 업스트림 헬스 |
| GET | `/health/render` | routes/health.ts | 렌더러 업스트림 헬스 |
| POST | `/api/ocr/wake` | routes/health.ts | OCR Space 깨우기 |
| POST | `/api/ocr` | routes/ocr.ts | 단일 이미지 OCR (multipart `file`, `lang`) |
| POST | `/api/ocr/batch` | routes/ocrBatch.ts | 배치 OCR |
| POST | `/api/render/card` | routes/render.ts | 카드 이미지 렌더 요청 |
| GET | `/api/render/card/status` | routes/render.ts | 렌더 상태/쿨다운 |
| GET/PUT | `/api/character-data` | routes/characterData.ts | 캐릭터 클라우드 동기화 |
| PUT | `/api/character-data/selected` | routes/characterData.ts | 선택한 캐릭터만 병합 저장 (`data`의 키 = 캐릭터 id, 나머지 캐릭터는 유지) |
| POST | `/api/users/sync` | routes/users.ts | 사용자 동기화 |
| GET/POST/PUT/DELETE | `/api/board/posts[/:postId[/comments[/:commentId]]]` | routes/board.ts | 게시판 CRUD |
| POST | `/api/client-event` | routes/clientEvent.ts | 클라이언트 이벤트 로그 |
| GET | `/api/dev/analytics` | routes/devAnalytics.ts | 일별 방문 통계(Supabase에서 읽기만) |
| GET | `/api/youtube/latest` | server.ts | 최신 유튜브 영상 |

## 3. OCR 서버 (`backend/paddle OCR`)

- `GET /health?lang=kr`, `GET /wake?lang=kr`
- `POST /ocr` — form-data `file`, `lang`
- `POST /ocr/batch`
- `lang`: `kr`, `en`, `jp`, `zh`
- `main` push 시 `.github/workflows/deploy-hf-ocr.yml`이 테스트 후 HF Space로 배포

## 4. Imagemaker (`backend/Imagemaker`)

- `GET /`, `GET /render/test`
- `POST /render/card` — JSON payload → `image/png`
  - 경로·URL에 들어가는 값(캐릭터/무기/에코/스탯/하모니 id, rank 등)은 `[A-Za-z0-9_-]{1,64}`만 허용, 목록·문자열 길이 제한. 위반 시 422 `{ "detail": "<필드>: <사유>" }` (`app/services/payload_validation.py`)
  - 필수 에셋을 못 불러오면 502 `{ "detail": "asset load failed" }`. 외부 에셋 요청 타임아웃 10초
- 테스트: `backend/Imagemaker`에서 `pytest` (pytest 필요, API 테스트는 httpx가 있을 때만 실행)
- 패널 렌더러: `app/renderers/*_panel.py`, 레이아웃 상수: `app/core/`

## 5. 환경변수 (이름만, 값은 커밋 금지)

- Gateway: `PORT`, `CORS_ORIGINS`, `CLIENT_IP_SOURCE`, `OCR_URL`, `OCR_CONCURRENCY`, `OCR_MAX_PENDING`, `RENDER_UPSTREAM`, `LOG_SECRET` 또는 `SUPABASE_LOG_SECRET`(IP 해시 솔트, 둘 중 하나 필수 — 없으면 시작 실패), `RENDER_CARD_CACHE_*`, `YOUTUBE_LATEST_CACHE_*`, `REDIS_URL`, `VERCEL_TOKEN`, `VERCEL_PROJECT_ID`, `VERCEL_TEAM_ID`, Supabase/Firebase 관리자 자격 증명
- Frontend: `VITE_*` (공개됨 — 비밀값 금지)
- Imagemaker: `PORT`(기본 8080), `ENV`

## 6. 프론트 OCR 파이프라인 (`frontend/src/api/ocr.*.ts`)

`ocr.preprocess` → `ocr.regions`(9개 영역 크롭) → 게이트웨이 OCR / `ocr.browser`(tesseract.js) → `ocr.match`(퍼지 매칭) → `ocr.crosscheck` → 스탯 계산.
개발용 확인 페이지: `/dev/ocr`.

## 7. 작업별 스펙 메모

새 기능의 스펙이 길어지면 여기에 `### <작업-slug>` 절을 추가하고, 해당 `handoff/<작업-slug>.md`에서 링크합니다.
