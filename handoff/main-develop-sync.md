---
task: main-develop-sync
owner: master
status: done
branch: sync/main-into-develop
updated: 2026-12-09
---

# main에만 있던 커밋을 develop에 동기화

## Goal
`git log develop..main` 14개 중 실제로 develop에 없는 기능 커밋 7개
(9e820ff, 6a120c4, 2ff6271, 51d14fc, 31e4774, ee486ee, 2431843)를 develop 기반 브랜치로 가져온다.
리팩터 6개(21099b3, d4ebd9b, 14846a6, df7d2f6, 8e61c2c, 4fdcae1) + revert 84bcd24 는 합쳐서 0 (`git diff 2431843 84bcd24` 비어 있음).

## Done
- `git fetch origin` 후 비교: local main == origin/main == 84bcd24e, local develop == origin/develop == 2e036ebc. 차이 없음.
- `.worktrees/sync` 에 develop(2e036ebc)에서 `sync/main-into-develop` 생성, `git merge --no-ff main`.
- 충돌 7개 파일 (아래 결정표). 데이터 파일(`datas/*`, score sheet, meta, guide, build targets, 릴리 항목)은 develop이 건드리지 않아서 **충돌 없이 main 값이 그대로 들어옴** → 날짜 비교가 필요한 값 충돌 없음.
- 양쪽이 모두 건드렸지만 자동 merge된 파일: `App.tsx`(LiveOcr 라우트 + 정보 페이지/NotFound 둘 다 있음 확인), `echoOptions.helpers.tsx`.
- 충돌 마커 검사: `git grep -nE '^(<<<<<<<|=======$|>>>>>>>)'` → 없음.

### 충돌 결정표
| 파일 | develop(ours) | main(theirs) | 선택 | 이유 |
|---|---|---|---|---|
| `frontend/vercel.json` | 커밋된 충돌 마커(`<<<<<<< Updated upstream`)가 남은 깨진 JSON | routes 버전 (live-ocr 없음) | `fix/vercel-json`(99da87d2)의 파일 그대로 = main routes + private 라우트에 `live-ocr` | 지시대로. 결과가 99da87d2와 바이트 동일 |
| `frontend/src/seo/pages.ts` (add/add) | main과 같고 `"/dev/live-ocr": "실시간 OCR"` 한 줄 추가 | live-ocr 없음 | ours | develop = main + live-ocr, 더 최신(12-07) |
| `frontend/tests/seo.test.mjs` (add/add) | private 경로 목록에 `/dev/live-ocr` 포함 | 없음 | ours | 위와 같음 |
| `CloudSync/CloudSyncManager.tsx` `getCharacterDataScore` | `calcHarmonySet(data)` (refactor 269faf42) | `withDefaultCharacterWeapon(data)` 후 로컬 `getHarmonySetFromData` (31e4774) | 합침: `prepared = withDefaultCharacterWeapon(data)` + `calcHarmonySet(prepared)` + `prepared.weaponId ?? null` | develop 구조 유지 + main 기능(기본 무기) 이식. `createSummaryFromCharacterData`의 `prepared`는 자동 merge됨 |
| `pages/Card/index.tsx` import 블록 | 없음 | `withDefaultCharacterWeapon`, `CharacterData` import | ours | 해당 코드가 develop에서 CloudSyncManager로 이동함 (거기에 이식) |
| `pages/Card/index.tsx` 함수 정의 블록 (~550줄) | `isCharacterId` 만 남김 (CloudSync/드래그 경고/하이라이트 등은 ae8251db에서 분리) | 옛 CloudSync 패널 전체 + `withDefaultCharacterWeapon` 사용 | ours | 분리된 코드는 `CloudSyncManager.tsx`, `Echo/EchoDragPerformanceNotice.tsx`, `cardView.helpers.ts` 등에 있음. main의 변경점(기본 무기)은 CloudSyncManager에 반영 |
| `pages/Card/index.tsx` `SCOREBOARD_URL`/`UI_BUTTON_POS` | 없음 (`cardView.helpers.ts`로 이동) | 컴포넌트 안 상수 | ours | develop 구조 |
| `pages/Card/index.tsx` stand/C1-6/art 이미지 3곳 | `${BASE_URL}/character/${assetCharacterId}/...` | `imageAsset("character/...")` (ee486ee) | `imageAsset(\`character/${assetCharacterId}/...\`)` | develop의 `assetCharacterId` + main의 `imageAsset`. 이제 안 쓰는 `const BASE_URL` 삭제. stand 이미지는 develop의 `rover?v=..`/stand.png 경로 버그도 main 방식으로 정리됨 |
| `runtime/characterData.helpers.ts` 노드/체인 블록 | `add()`/`bonus` 구조 (refactor 269faf42) | 옛 `equipmentStats` 구조 + `healBns` 노드 추가 (31e4774) | ours + `add("healBns", C_baseStat.healBns, { kind: "nodes" })` | develop 구조에 main 기능 이식 |
| `runtime/characterData.helpers.ts` 합계 블록 | `bonus` 기반 element/type 합계 | 옛 구조 + `if (type !== "heal") stats.heal = healBns` | ours + `if (characterData.type !== "heal") { stats.heal = bonus.healBns; }` | 위와 같음 (`bonus`에 하모니도 포함됨) |
| `stores/characterDataStore.tsx` import | `createEmptyCharacterData` import, 안 쓰는 import 정리됨 | `createDefaultCharacterData`, `resolveCharacterWeaponId` 추가, 옛 import 유지 | develop 정리본 + main의 두 import, `createEmptyCharacterData` 제거 | 본문은 자동 merge로 main의 `createDefaultCharacterData`/`resolveCharacterWeaponId` 사용 |

### 검증 (sync 브랜치, `frontend/`, `backend/gateway/`)
- `npx tsc -p tsconfig.app.json --noEmit`: 22 errors (develop 기준선 22). 새로 생긴/사라진 것 없음. ProfileEdit.tsx 오류 메시지에 `"lily"`가 추가된 것만 다름.
- `npm run lint`: 196 errors / 5 warnings (develop 195 / 6).
  - +1 `echoOptions.helpers.tsx` react-refresh/only-export-components: main 2431843이 추가한 `getSubStatOptions` export. main 코드 그대로라 merge 원인 아님.
  - -1 warning `ProfileView.tsx` exhaustive-deps: main이 `BASE_URL` 제거해서 사라짐.
- `npm run build` (vite build + prerender): 성공. dist: index/about/guide/privacy/terms/card/app/private/404 html (+guide/scoring). "Pre-rendered 7 public pages, application shells and 404 page." prerender 중 vite dep-scan "server is being restarted or closed" 로그가 나오지만 exit 0 (추측: prerender가 끝나고 `server.close()` 할 때 나오는 소음, main에서도 동일).
- `node --test tests/`: 121개 중 120 통과, 1 실패:
  `stat-contributions.test.cjs` "Lily equips Lullaby, recommends Formrender..." — `guideMainEcho` 기대값 `A04`, 실제 `X78`. main 2431843이 릴리 메인 에코를 X78로 바꿨는데 ee486ee의 테스트를 안 고침 → **main에서도 실패하는 기존 문제**. 고치지 않음 (마스터 결정: 테스트를 X78/새 harmonySets 순서로 맞출지).
  - 후속(2026-12-09): 마스터 결정대로 테스트 기대값만 main 2431843에 맞춤 (데이터는 그대로). `guideMainEcho` `X78`("Fallacy of No Return", Cost4), `harmonySets` `[Rejuvent, Yearning]`, X78 type이 첫 세트(Rejuvent) 포함, `subResReq` 50. 재실행 `node --test tests/`: **121/121 통과**.
- `seo.test.mjs`: 통과 (live-ocr 포함).
- gateway: `npx tsc --noEmit` 통과, `npm run test:security` 통과, `npm run test:board` 통과.

- (2026-12-09) 마스터 요청으로 claude가 로컬 develop에 `--no-ff` merge (0d46d203). 충돌 없음. merge 후 develop에서 검증: frontend tsc 22 errors, lint 196 errors/5 warnings, build OK, `node --test tests/` 123/123, gateway tsc 0 errors. push 안 함.

## Next
- [x] develop에 merge 완료 (0d46d203, 로컬). push는 마스터
- [x] Lily 테스트 기대값 결정 → X78 기준으로 갱신함 (위 참고)
- [ ] `fix/vercel-json`은 이 merge에 포함됨(vercel.json 바이트 동일) → 코드는 별도 merge 불필요. 남는 건 `handoff/vercel-json.md`뿐 (`fix/vercel-json-on-sync`에 sync 위로 rebase한 복사본: 이 파일 하나만 추가)
- [ ] data-types는 원본 대신 `refactor/data-types-on-sync`(이 브랜치 위로 rebase, 릴리를 새 데이터 형태로 변환)를 merge. 상세는 그 브랜치의 `handoff/data-types.md` "3차"
- 권장 merge 순서: ① `sync/main-into-develop` → develop ② `refactor/data-types-on-sync` (6147146f 위에 있음, 이 handoff 커밋과 파일 안 겹침) ③ (선택) `fix/vercel-json-on-sync`로 handoff 기록만

## Blockers
없음. 애매한(양쪽이 다르게 동작을 바꾼) 충돌은 없었음.

## Notes
- `frontend/npm install` 시 esbuild 등 install-scripts가 승인 대기 경고를 냈지만 build는 정상.
