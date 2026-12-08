# AGENTS.md — WuWa DEV 에이전트 공통 규칙

이 파일은 이 레포에서 일하는 **모든 AI 에이전트(Claude, Codex, Gemini)의 단일 기준 문서**입니다.
규칙·설계 의도·컨벤션은 여기에만 적습니다. `CLAUDE.md`, `GEMINI.md`, `.gemini/settings.json`은 이 파일을 가리키기만 합니다.
긴 API/스펙 설명은 [`docs/SPEC.md`](docs/SPEC.md)에 둡니다.

- 사람(오너): **마스터** — 최종 결정과 push/merge는 항상 마스터가 합니다.
- 에이전트: `claude`, `codex`, `gemini` (handoff 파일의 `owner` 값으로 이 이름을 씁니다)

---

## 1. 프로젝트 개요

Wuthering Waves 캐릭터 스펙 카드 생성 서비스 (https://www.wuwa.dev).
게임에 공개 API가 없어서, 장비 화면 스크린샷을 OCR로 읽고 → 정규화 → 게임 데이터 매핑 → 스탯 계산 → 카드 이미지를 렌더링합니다.

| 영역 | 경로 | 스택 | 배포 |
|---|---|---|---|
| 프론트엔드 | `frontend/` | React 19 + TypeScript + Vite 7, Zustand, dnd-kit, react-router 7, Firebase | Vercel |
| 게이트웨이 | `backend/gateway/` | Node + Fastify 4 + TypeScript (`tsx`로 실행), Supabase, Redis(선택) | Railway |
| OCR 서버 | `backend/paddle OCR/` | Python 3.10 + FastAPI + PaddleOCR | Hugging Face Space (Docker) |
| 이미지 렌더러 | `backend/Imagemaker/` | Python + FastAPI + Pillow (uvicorn) | — |
| Firestore 규칙 | `firestore.rules`, `backend/firebase-security/` | Firebase | — |

흐름: `Frontend → Gateway(/api/*) → OCR 서버 / Imagemaker`. 프론트는 OCR·렌더러를 직접 부르지 않고 항상 게이트웨이를 거칩니다.
자세한 엔드포인트는 [`docs/SPEC.md`](docs/SPEC.md).

## 2. 빌드·테스트 명령

작업한 영역의 명령은 커밋 전에 반드시 돌리고, 결과를 handoff 파일에 적습니다.

**frontend/**
```powershell
npm install
npm run dev        # 개발 서버
npm run build      # vite build (빌드 확인)
npx tsc -p tsconfig.app.json --noEmit  # 타입 체크 (vite build는 타입 검사를 하지 않음)
npm run lint
npm run test:ocr   # node --test tests/ocr*.test.cjs
npm run test:cloud
node --test tests/  # tests/*.test.cjs 전체
```

**backend/gateway/**
```powershell
npm install
npx tsc --noEmit
npm run test:security
npm run test:board
npm run test:redis
npm run test:traffic
npm run test:analytics
npm start          # tsx src/server.ts
```
`*:live` 스크립트는 실제 DB/Redis에 붙으므로 마스터가 요청할 때만 실행합니다.

**backend/paddle OCR/** (경로에 공백이 있으니 따옴표 필수)
```powershell
python -m pip install -r requirements-ci.txt
python -m py_compile main.py ocr_config.py ocr_engine.py image_processing.py ocr_service.py
pytest
```

**backend/Imagemaker/**
```powershell
python -m pip install -r requirements.txt
python run.py      # uvicorn app.main:app, PORT 기본 8080
```

## 3. 브랜치·커밋 규칙

- **작업은 항상 `develop`에서 분기**합니다. 브랜치 이름: `feat/…`, `fix/…`, `refactor/…`, `chore/…`, `docs/…`.
- **`main`에는 절대 커밋하지 않습니다.** `main` push는 OCR 서버 자동 배포(GitHub Actions)를 트리거합니다.
- **에이전트는 push하지 않습니다.** 커밋까지만 하고, push/PR/merge는 마스터가 합니다.
- **작업 단위마다 커밋**하고, 커밋 메시지는 **한국어**로 씁니다. 형식은 Conventional Commits:
  - `feat(gateway): OCR 배치 요청에 타임아웃 추가`
  - `fix(frontend): 에코 슬롯 드래그 후 인덱스 어긋남 수정`
  - `refactor: 하모니 세트 계산 공통화`
  - scope 예: `frontend`, `gateway`, `ocr`, `imagemaker`, `card`, `board`, `handoff`
- 커밋하기 전에 `git status`로 내 작업 외의 파일이 섞이지 않았는지 확인합니다. 다른 에이전트의 변경을 되돌리거나 덮어쓰지 않습니다.
- `.env`, 키, 토큰은 커밋하지 않습니다. 새 환경변수가 필요하면 이름과 용도만 `docs/SPEC.md`에 적습니다.

## 4. 코드 컨벤션

- 프론트: TypeScript strict, `@/` 별칭(`frontend/src`), 컴포넌트는 `components/features/<영역>/`, 페이지는 `pages/`, 게임 데이터는 `datas/`, UI 문자열은 `locales/dictionaries/`(하드코딩 금지, `kr`/`en`/`jp`/`zh` 모두 채움).
- 게이트웨이: 라우트는 `src/routes/<이름>.ts`에 `app.get/post(...)` 등록 함수로 분리, 공통 로직은 `src/services/`, `src/lib/`. 새 라우트에는 `*.test.ts`를 같이 둡니다.
- Python 서버: FastAPI 라우터 구조 유지, 내부 호출은 `internal_auth` 미들웨어를 거칩니다.
- 기존 파일의 스타일(들여쓰기, 따옴표, 네이밍)을 그대로 따릅니다. 관련 없는 리포맷·대규모 리네이밍은 하지 않습니다.
- 디버그 `console.log`는 남기지 않습니다.

## 5. 핸드오프 프로토콜 (`handoff/`)

에이전트 간 인수인계는 대화가 아니라 **레포 안의 파일**로 합니다. 상세 설명은 [`handoff/README.md`](handoff/README.md), 양식은 [`handoff/_TEMPLATE.md`](handoff/_TEMPLATE.md).

1. **작업 하나 = 파일 하나**: `handoff/<작업-slug>.md` (예: `handoff/ocr-capture.md`). slug는 영문 소문자·하이픈.
2. 파일 맨 위 front-matter:
   ```yaml
   ---
   task: ocr-capture
   owner: claude          # claude | codex | gemini | master
   status: in-progress    # todo | in-progress | blocked | review | done
   branch: feat/ocr-capture
   updated: 2026-12-08
   ---
   ```
   본문에는 `## Done`, `## Next`, `## Blockers`, `## Notes` 섹션을 둡니다.
3. **작업 시작 전**: `handoff/`에서 같은 작업 파일이 있는지 확인합니다. `owner`가 다른 에이전트이고 `status`가 `in-progress`면 **손대지 않고** 마스터에게 알립니다.
4. **작업을 맡을 때**: `owner`를 내 이름으로, `status: in-progress`로 바꾸고 커밋합니다.
5. **작업 중/끝낼 때**: `Done`(한 일, 돌린 테스트와 결과), `Next`(다음 사람이 바로 할 일), `Blockers`(막힌 점, 마스터 결정이 필요한 것)를 갱신하고 `updated`를 바꿉니다. 코드 커밋과 같은 커밋에 포함해도 됩니다.
6. **넘길 때**: `owner`를 다음 담당으로 바꾸고 `status: todo`(또는 `review`)로 둡니다. 다음 에이전트는 이 파일만 읽고 이어갈 수 있어야 합니다.
7. **완료**: 마스터가 merge한 뒤 `status: done`. 파일은 기록으로 남겨둡니다(지우지 않음).
8. handoff 파일은 사실만 적습니다. 추측은 "추측:"이라고 표시합니다.

## 6. 동시 작업: 에이전트당 git worktree

여러 에이전트가 같은 체크아웃에서 브랜치를 바꾸면 서로의 작업을 망가뜨립니다. **동시에 일하는 에이전트는 각자 worktree를 씁니다.**

- 메인 체크아웃(`C:\Projects\wuthering`)의 브랜치는 **바꾸지 않습니다** (다른 에이전트가 쓰고 있을 수 있음).
- worktree는 레포 안 `.worktrees/` 아래에 만듭니다 (`.gitignore`에 `/.worktrees/`가 있어 메인 체크아웃 status에 안 잡힙니다. 이 규칙이 아직 없는 브랜치에서는 `.git/info/exclude`에 추가하세요).

```powershell
# develop에서 새 작업 브랜치 + worktree 만들기
git worktree add -b feat/ocr-capture .worktrees/ocr-capture develop

# 이미 있는 브랜치를 worktree로 열기
git worktree add .worktrees/ocr-capture feat/ocr-capture

# 목록 / 정리 (merge 끝난 뒤)
git worktree list
git worktree remove .worktrees/ocr-capture
```

- worktree마다 `node_modules`가 따로 필요하므로 해당 폴더에서 `npm install`을 다시 합니다.
- 같은 브랜치를 두 worktree에서 동시에 체크아웃할 수 없습니다 (git이 막아줌). 같은 작업은 한 에이전트만.
- 한 작업 = 한 브랜치 = 한 worktree = 한 handoff 파일.

## 7. 하지 말 것

- `main` 커밋/push, 모든 push, force-push, `git reset --hard`, 다른 브랜치 삭제
- 공용 `git stash` 사용 (worktree 간에 공유됨. 필요하면 WIP 커밋으로 대신)
- 배포·운영 DB 변경, `sql/*.sql` 마이그레이션 실행 (작성은 OK, 적용은 마스터)
- 의존성 메이저 업그레이드나 새 패키지 추가를 묻지 않고 하기
