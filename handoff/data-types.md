---
task: data-types
owner: claude          # claude | codex | gemini | master
status: in-progress    # todo | in-progress | blocked | review | done
branch: refactor/data-types
updated: 2026-12-09
---

# 프론트 게임 데이터 타입 정리 (EchoId·에코 cost 조회·CharacterStat 키)

## Goal
`frontend/src/datas`의 타입을 좁히고 중복 조회 코드를 정리한다. 계산 결과·저장/외부 데이터 형태는 바꾸지 않는다.

## Done
- (2d437814) 핸드오프 파일 추가
- (5608d3f4) 1: `echoDict`를 `satisfies`로 선언, `EchoId`를 cost별 키 유니온으로 정의. `BuildTargetVariant.mainEchoId`도 `EchoId`로 좁힘(arca.ts 포함).
- (e4890e6f) 2: `echos.ts`에 `echoById`(id → 데이터 + `id` + `cost`)와 `getEcho`/`getEchoCost`/`isEchoOfCost` 추가. makeEchoRuntime, ocr.api.helper, ocr.batch.resolve, ocr.vision, tooltipContent, Card/Detail, EchoEditor, EchoOcrResultEditor, characterData.helpers의 cost별 사전 훑기를 교체. 못 찾았을 때 기본 cost(4 또는 1)는 각 자리에서 그대로. cost별 목록(`getEchoOptionBase`)은 `echoDict[costKey]` 유지. 테스트 목(echo-main-option, ocr-crosscheck)에 같은 헬퍼 추가.
- (01affa1c) 6: `maxResCount`·`isCritInvalid`(읽는 곳 없음, gateway/Imagemaker/tests 포함 grep), `echos.ts`의 `EchoRuntime` 인터페이스·`createEmptyEcho`, 2번 이후 쓰이지 않게 된 `getEchoCostKey`, meta Omit의 `cost1MainStats` 제거. maxResCount만 바꾸던 switch case(encore/zhezhi/yinlin/calcharo)는 빈 case가 되어 삭제.
- (244d7c2a) 3: `CharacterStat`의 `CritRate/CritDmg/ResonanceBns` → `critRate/critDmg/resonanceBns`, `typeBns` 튜플 → `elementBns`(원래 [0])·`attackTypeBns`(원래 [1]). 데이터 60개 항목 스크립트 치환(숫자 741개 순서·값 동일 확인). characterData.helpers의 이중 합산 의심 NOTE와 계산은 그대로.
- 테스트(frontend, 각 항목마다 실행, 시작 전과 동일):
  - `npx tsc -p tsconfig.app.json --noEmit`: 기존 오류 22개 그대로(EchoEditor·ProfileEdit·Board*·seasonUtils·makeEchoRuntime setId `""` 등). 새 오류 없음.
  - `npm run lint`: 기존 195 errors / 6 warnings 그대로, 출력 동일.
  - `npm run build`: 성공.
  - `node --test tests/`: 103/104 통과. 실패 1개 `tests/seo.test.mjs`는 develop의 `frontend/vercel.json`에 merge 충돌 표시(`<<<<<<< Updated upstream`)가 남아 있어서 JSON 파싱 실패(이 작업 전부터).
- 계산 스냅샷: 60개 캐릭터 × 5개 구성(무기 유/무, 돌파 0/2/6, 정상/엇갈린 cost·무효 주옵·-1 슬롯)으로 calcBaseStat, calcCharacterStatDetails, 에코 점수, 최종 점수, 치확 보정, meta, getCharacterScore, 빌드 타깃, 렌더 payload(createPayloadData), 툴팁, + 187개 에코의 makeEchoRuntime/툴팁/parseVisionResponse/textsToStats, getEchoOptionBase를 변경 전후로 비교 → 동일. 예외: 스탯 게이지 기여도 `contributions[].name`(메인 에코)에 `id`, `cost` 필드가 추가로 붙음. UI는 `name[lang]`만 읽으므로 화면 영향 없음, 저장·전송되지 않음. getCharacterScore 비교 시 삭제한 `maxResCount`·`isCritInvalid`는 제외.

## Next
- [ ] 마스터 리뷰 후 develop에 merge
- [ ] (별도 작업 후보) characterData.helpers.ts의 elementBns/attackTypeBns 이중 합산 여부를 게임 내에서 확인
- [ ] (별도 작업 후보) develop의 `frontend/vercel.json` 충돌 표시 정리

## Blockers
없음

## Notes
- 저장/외부 데이터 형태(클라우드 동기화, localStorage, Supabase/Firestore, 렌더 payload)는 바뀌지 않음. `CharacterStat`(characterStats.ts)은 코드 내부 정적 데이터일 뿐 저장되지 않음.
- `Detail.tsx`의 기존 `echoId in echoes`는 프로토타입 키("constructor" 등)도 통과시켰는데, `getEcho`는 `Object.hasOwn`이라 그런 잘못된 id에는 null을 돌려줌. 정상 EchoId에서는 동일.
- `src/pages/Debug.tsx`의 `"ResonanceBns"` 문자열은 렌더 payload 샘플의 statId 값이라 건드리지 않음.
