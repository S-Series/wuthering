---
task: data-types
owner: master          # claude | codex | gemini | master
status: done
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

### 2차 (2026-12-09, claude)
- (6152703d) 핸드오프 담당 변경.
- 스냅샷 하네스 확장 후 이 브랜치 머리(b7560cf2 + 6152703d)에서 기준 재생성: 위 구성에 돌파 1·2 구성 추가, 60명 × 돌파 0~6 × cost3 공명효율 주옵 0~3개 × 무기(없음/sword004/sword001)로 getCharacterMeta·getCharacterScore, 무기 94개 × R1/R5의 기초 스탯·기여도·최종 스탯·빌드 비교·렌더 payload·툴팁, arca baselines와 캐릭터별 profile. 두 번 찍어 결정적인지 확인.
- (599566e4) 7: `datas/ids.ts`에 `CHARACTER_IDS`와 `CharacterId`. `characterStat`은 `as const satisfies Record<CharacterId, CharacterStat>`. src의 import 27개 파일을 `@/datas/ids`로 옮기고 characterStats.ts의 `CharacterId` export는 제거(남은 사용처 없음).
- (b56d4a43) 5: `getCharacterMeta`의 switch → `characterMetaOverrides: Partial<Record<CharacterId, { minConstell, patch }[]>>`. `getCharacterScore`의 switch → `characterScoreRules: Partial<Record<CharacterId, { minConstell?, when?, patch }[]>>`. sigrika/brant의 cost3 공효 주옵 개수·브랜트 전무 조건은 `when` 함수. 미사용이 된 `character` import 제거.
- (e7316ca0) 8: Stat, Character, Weapon, HarmonyOption, EchoData, Namecard가 `LocaleText`(stores/appStore)를 extends. appStore는 react만 import하고 `import type`은 빌드에서 지워지므로 순환·런타임 의존 없음(periodic/types.ts와 같은 방식)이라 `locale.types.ts`는 만들지 않음.
- (7a2e7979) 9: `ids.ts`에 `KeyedRecord`/`KeyedById`/`AssertKeyedById`/`AssertGroupsKeyedById`. character·weaponDict는 `satisfies KeyedRecord<...>`(공개 타입은 `Record` 그대로. 선언 타입을 KeyedRecord로 바꾸면 Card/index.tsx에서 TS2590 "union too complex"가 나서 satisfies로 함), weapon은 종류별 `WeaponTableIdCheck`, harmony는 `HarmonyTableIdCheck`. 런타임 스캔 결과 캐릭터·무기·하모니·FixedStats에 키≠id 없음(echoDict 항목은 `id` 필드 자체가 없어 범위 밖). `@ts-expect-error` 임시 파일로 어긋난 id를 실제로 잡는 것 확인.
- (34a8deac) 10: `WeaponStat`을 `{ atk, subStats: readonly { statId, value }[] }`로(0: 주옵션, 1: 무기 효과). 값 0인 채우기 칸 46개 제거(atk 0 ×39, dummy 0 ×5, dummy 무기 2칸). dummy 무기는 `subStats: []`. `getWeaponPrimaryStat`(없으면 `{ statId: "dummy", value: 0 }`)/`getWeaponEffectStat` 추가. characterData.helpers, tooltipContent, render.api, Card/index.tsx와 테스트 2개 수정. Character.tsx·buildTargets는 `atk`/존재만 봐서 그대로. 무기 94개 값 전수 대조 일치. Imagemaker payload(`weapon.stats: [atk, 주옵 값]`, `weapon.statType`)는 경계에서 기존 형식 그대로 생성.
- (2f88330a) 11: 파싱 코드를 `datas/buildTargets/arca.parse.ts`로 그대로 이동, `scripts/build-arca-targets.mjs`(`npm run gen:arca`, `-- --check` 지원)가 Vite SSR로 실제 weapon/harmony/character 테이블을 써서 `arca.generated.json`(source 메타 + baselines) 생성. `arca.ts`는 JSON만 import(`arca.parse`는 import type이라 번들 제외; 빌드 결과에서 원본 snapshot 필드가 빠진 것 확인). `arca-snapshot.json`은 유지. 생성 결과 = 기존 런타임 결과(JSON 기준 deepStrictEqual, 45명). build-targets 테스트에 생성 파일 sha256 = snapshot sha256 확인 1개 추가.
- (e162ea02) 4: `handoff/data-types-item4-report.md` 작성(데이터 변경 없음). 요약은 아래 Notes.
- 테스트(2차 각 항목마다 + 마지막에 전체):
  - `npx tsc -p tsconfig.app.json --noEmit`: 22개 그대로(ProfileEdit 오류 메시지의 유니온 표시 순서만 바뀜). 새 오류 없음.
  - `npm run lint`: 195 errors / 6 warnings 그대로.
  - `npm run build`: 성공.
  - `node --test tests/`: 104/105 통과(새 sha 테스트 포함). 실패 1개는 `seo.test.mjs`. 이 브랜치의 vercel.json은 아직 충돌 표시가 있고, 고쳐도 develop에 `src/seo/prerender.tsx`가 없어서 실패함(`fix/vercel-json` 브랜치 handoff 참고).
  - `npm run gen:arca -- --check`: 최신.
  - 스냅샷: 기준과 동일. 예외 두 가지만 확인 후 제외: (a) `weapons.*.raw`(weaponStat 원본 형태 자체, 10번에서 값 전수 대조), (b) arca variant의 값이 `undefined`인 키 315개(`main4Exact`, `main3Options`, `mainEchoId`, `weaponId`, `setRules`)가 JSON이라 빠짐. 이 필드들은 속성 접근으로만 읽고 baseline에는 undefined 값이 없어서 동작 동일.

### 3차: sync 위로 시험 rebase (2026-12-09, claude, 브랜치 `refactor/data-types-on-sync`)
- 원본 `refactor/data-types`(21164529)는 그대로 두고, 복사 브랜치를 `sync/main-into-develop`(6147146f, main 동기화 merge) 위로 **rebase**(merge 아님). 15개 커밋 모두 적용.
- rebase 중 충돌/수정 (해당 커밋 안에서 해결):
  - 80634de6 (CharacterStat 키): `characterData.helpers.ts` 3곳 — main의 `healBns` 노드/`stats.heal` 추가 + 리팩터의 `elementBns`/`attackTypeBns` 둘 다 반영. `characterStats.ts`의 lily 항목(자동 merge, 옛 형태)을 `critRate/critDmg/resonanceBns/elementBns/attackTypeBns`로 변환(값 동일).
  - ffd6667e (ids.ts): `CHARACTER_IDS`에 `"lily"` 추가(characterStats 순서대로 맨 앞). main이 새로 만든 `characterWeapons.ts`, `runtime/characterDefaults.ts`, `buildTargets/baselines.ts`의 `CharacterId` import를 `ids`로 변경. `characterDataStore.tsx` import 충돌은 `ids` + main의 `createDefaultCharacterData`/`resolveCharacterWeaponId`.
  - 7e3fb24a (switch → 테이블): `characterScoreSheet.ts` 충돌은 테이블 루프 선택. main 2ff6271(10-30)이 수수 6돌 점수 보정 case를 지웠으므로 `characterScoreRules.suisui`도 삭제. lily 점수 시트의 `maxResCount: 2` 삭제(6a4bd979에서 필드 자체가 제거됨). meta override 테이블은 main 변경 없음(lily는 일반 항목만 추가).
  - 12ae0950 (arca 생성): `build-targets.test.cjs` 충돌은 리팩터의 sha 테스트 + main의 provisional(lily) 테스트 제목 둘 다 유지.
- 별도 커밋(fix): `weaponStats.ts` pistol009(main이 추가, 옛 value/statType) → `subStats`. `characterWeapons.isUsableCharacterWeapon`을 `subStats.length >= 1` + 값 finite 검사로 변경(0 채우기 칸이 빠져 1칸 무기가 생기므로 `>= 2`는 틀림). `character-favorites.test.cjs`가 `weaponStat.sword009.subStats = []`로 망가뜨리게 수정.
- `npm run gen:arca -- --check`: 최신(main이 arca 입력을 바꾸지 않음, lily는 provisional이라 arca 밖).
- 테스트(sync 머리 대비): tsc 22개 동일, lint 196/5 동일, build+prerender 성공, `node --test tests/` 121/122 — 실패 1개는 sync에도 있는 lily `guideMainEcho` A04/X78 기존 문제.
- 스냅샷(이 세션 하네스 = 이전 하네스 + 무기 94개×R1/R5, 61명×돌파 0~6 meta/점수, 캐릭터별 기본 무기·사용 가능 무기 목록): before = sync 머리, after = 이 브랜치. `--normalize-names` 후 차이는 arca variant의 undefined 키 990개(`main4Exact`/`main3Options`/`mainEchoId`/`weaponId`/`setRules`)뿐. 메인 에코 기여도 이름의 `id`/`cost`는 normalize로 제외. **lily 관련 차이 0**.

### 4차: 카르티시아 6돌 3코 주옵 (2026-12-09, claude, 브랜치 `refactor/data-types-on-sync`)
- 마스터 결정: 카르티시아는 6돌 미만이면 3코 비추천. 기본 `characterMeta.cartethyia.cost3MainStats: []`는 의도된 값(주석 추가). `characterMetaOverrides.cartethyia = [{ minConstell: 6, patch: { cost3MainStats: [hpPct, aeroBns] } }]` 추가.
- 소비처 점검:
  - 바꾼 곳 1개: `runtime/characterData.helpers.ts` `calcAllEchoScore`가 `characterMeta[cId]`(기본 meta)를 `calcEchoScore` → `isValidEchoMainOption`에 넘기고 있었음 → `getCharacterMeta(cId, character.constell[0])`로 변경. 이게 없으면 6돌이어도 3코 주옵 -10점이 그대로 남음. `calcEchoScore`가 meta에서 읽는 것은 `statType`/`isNeedCrit`/주옵 목록뿐이고 기존 override는 `resReq`/`subResReq`만 바꾸므로 다른 캐릭터 점수는 그대로.
  - 이미 실제 돌파를 쓰는 곳(변경 없음): `getStatOptionBase(lang, id, cost, constell)`의 `mainMeta`(호출부 EchoEditor·EchoOcrResultEditor가 `characterData.constell[0]` 전달), `pages/Card/Detail.tsx`(Cost 3 목록), `CardStatGauges.tsx`, `calcFinalScore`, `tooltipContent`(보는 캐릭터 본인은 `chain`, 다른 캐릭터 툴팁은 0 — 그 캐릭터의 돌파를 알 수 없음. `statType`/`resReq`만 읽음).
  - 기본 meta를 직접 읽지만 그대로 둔 곳: `getEchoScoreMultiplier`(`subResReq`; 돌파를 넘기면 lynae·iuno·encore·zhezhi·yinlin·calcharo 점수가 바뀜), `getStatOptionBase`의 `flatRelevantStat`(`statType`만), `scoreSetEffects.ts`(`harmonySets[0]`만). 모두 `cost3MainStats`와 무관.
  - `countInvalidEquippedMainOptions`는 src에서 호출하는 곳이 없음(테스트만).
- arca 빌드 타깃과의 관계(변경 없음, 보고만): `runtime/buildTargets.ts`는 meta도 돌파도 읽지 않음. 카르티시아 variant는 `44111-권장`(allowed3 없음, 기본 무기 sword006, hp 50000/공효 120/크확 70/크피 260)과 `43111-권장`(main3 `[aeroBns]` 고정, `weaponId: sword003`, baseline은 공효 120뿐). 43111은 돌파가 아니라 무기(sword003)에 묶여 있음. 결과:
  - 6돌 미만 + 43111(3코 기류): 빌드 타깃은 43111 variant로 맞지만 점수·드롭다운은 3코 주옵 무효(-10).
  - 6돌 + 3코 체력%: meta는 유효지만 arca 43111은 `aeroBns`만 허용 → `matchesMainOptions` false, 추천 variant는 44111로 떨어지고 주옵 조건 불일치.
  - 6돌 + 3코 기류 + sword003 아님: 주옵은 맞지만 무기 조건 불일치.
- 6돌 미만 카르티시아의 상세 페이지 Cost 3 줄은 스탯 없이 비어 보임(기존과 동일).
- 테스트: `tests/echo-main-option.test.cjs`에 1개 추가(0·5돌 hpPct/aeroBns/atkPct 무효, 6돌 hpPct/aeroBns 유효·atkPct 무효, 드롭다운 tier와 `calcAllEchoScore` 점수 +10 확인).
  - `npx tsc -p tsconfig.app.json --noEmit`: 22개 그대로.
  - `npm run lint`: 196 errors / 5 warnings 그대로.
  - `node --test tests/`: 123/123 통과.
  - `npm run build`: 성공(prerender 포함). `npm run gen:arca -- --check`: 최신.
  - 스냅샷(임시 하네스, 레포 밖): 61명 × 돌파 0~6 × (4코 주옵 5종 × 3코 주옵 10종)으로 getCharacterMeta, getStatOptionBase(cost 1/3/4), calcAllEchoScore, calcFinalScore(공효 충분/부족), 무효 주옵 개수를 변경 전(7fbbd0d0)·후 비교 → 차이는 `cartethyia@6`의 meta.cost3MainStats, 3코 드롭다운, 3코 주옵 hpPct/aeroBns 조합의 점수뿐. 다른 캐릭터·카르티시아 0~5돌은 동일.

### 5차: 카르티시아 기준 6돌 → 3돌 (2026-12-09, claude, 브랜치 `refactor/data-types-on-sync`)
- 마스터 결정 변경: 3코 주옵(hpPct, aeroBns)은 **3돌부터** 유효. `characterMetaOverrides.cartethyia`의 `minConstell` 6 → 3, 기본 항목 주석도 "3돌 미만은 3코 비추천"으로 수정. 4차 기록의 "6돌"/"6돌 미만"은 이제 "3돌"/"3돌 미만"으로 읽을 것(소비처 점검·arca 관계 내용은 그대로 유효).
- 테스트 수정: `tests/echo-main-option.test.cjs` — 0·2돌 hpPct/aeroBns/atkPct 무효, 3·6돌 hpPct/aeroBns 유효(2돌 대비 점수 +10)·atkPct 무효.
  - `node --test tests/`: 123/123 통과.
  - `npx tsc -p tsconfig.app.json --noEmit`: 22개 그대로.
  - `npm run build`: 성공(prerender 포함). `npm run gen:arca -- --check`: 최신.
  - lint·스냅샷 하네스는 이번에는 돌리지 않음.

- (2026-12-09) 마스터 요청으로 claude가 `refactor/data-types-on-sync`(6f0fce54)를 로컬 develop에 `--no-ff` merge (d9a54c9f). 충돌 없음. merge 후 develop에서 검증: frontend tsc 22 errors, lint 196 errors/5 warnings, build OK, `node --test tests/` 123/123, gateway tsc 0 errors. push 안 함.

## Next
- [x] develop에 merge 완료 (d9a54c9f, `refactor/data-types-on-sync`를 merge). 원래 항목: 마스터 리뷰 후 develop에 merge (`fix/vercel-json`과는 파일이 겹치지 않음). sync를 먼저 merge한다면 원본 대신 `refactor/data-types-on-sync`를 merge
- [ ] 마스터 결정: item 4 리포트의 필드별 소유권 제안 → 정해지면 일관성 테스트부터 추가
- [ ] (별도 작업 후보) characterData.helpers.ts의 elementBns/attackTypeBns 이중 합산 여부를 게임 내에서 확인
- [ ] (별도 작업 후보) arca-snapshot.json을 고치면 `npm run gen:arca`를 꼭 돌릴 것. CI에 `npm run gen:arca -- --check` 추가 고려

## Blockers
없음

## Notes
- 저장/외부 데이터 형태(클라우드 동기화, localStorage, Supabase/Firestore, 렌더 payload)는 바뀌지 않음. `CharacterStat`(characterStats.ts)은 코드 내부 정적 데이터일 뿐 저장되지 않음.
- `Detail.tsx`의 기존 `echoId in echoes`는 프로토타입 키("constructor" 등)도 통과시켰는데, `getEcho`는 `Object.hasOwn`이라 그런 잘못된 id에는 null을 돌려줌. 정상 EchoId에서는 동일.
- `src/pages/Debug.tsx`의 `"ResonanceBns"` 문자열은 렌더 payload 샘플의 statId 값이라 건드리지 않음.
- 5번 작업 중 발견(값은 안 바꿈): `characterMetaOverrides` 주석과 값이 다름. lynae 주석 "6돌"인데 1돌부터 적용, calcharo 주석 "1돌"인데 2돌부터 적용.
- item 4 요약: 무기 4건(changli·lingyang은 guideWeapons가 빈 배열, calcharo는 arca 무기가 guide에 없음, encore 순서 다름), 메인 에코 2건(suisui·lucilla: arca는 3코 메인 에코 빌드), 세트 14건, 4코 주옵 38건(32건은 meta ⊇ arca라 의도된 차이, 실제 충돌은 shorekeeper·verina), 3코 4건(cartethyia meta가 빈 배열이라 3코 주옵이 전부 무효 판정 → 데이터 버그 후보), 공명 효율 17건(툴팁·점수의 meta.resReq와 게이지·목표의 arca 값이 다름). guideWeapons 빈 배열 10명, arca 없는 캐릭터 15명.
- 이번 작업용 스크립트(스냅샷 하네스 등)는 레포에 넣지 않음. 재현이 필요하면 말해 주세요.
