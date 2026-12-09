---
task: meta-first-build-targets
owner: master
status: review
branch: feat/meta-first-build-targets
updated: 2026-12-09
---

# 빌드 목표·게이지를 characterMeta/guide 우선으로 변경

## Goal
마스터 결정: characterMeta(와 guide)가 모든 곳의 기준이다. 게이지·빌드 목표 패널에서 arca와 meta가 같은 것을 정의하면 meta를 쓴다.
예외로 브랜트·벨리나는 먼저 meta 값을 arca 값으로 바꾼 뒤 동일하게 meta 우선을 적용한다.

## Done
### 커밋 1 — `feat(frontend): 브랜트·벨리나 meta 값을 arca 기준으로 갱신`
- `frontend/src/datas/characters.meta.ts`
  - brant: `resReq` 260 → 270, `cost3MainStats` [공효, 용융, 공%] → [공효, 용융].
    - `subResReq` 60 유지. 다른 캐릭터에서 `resReq`로부터 유도되는 규칙이 없음(260→50/60, 200→50, 150→50, 그 외는 resReq-100). 쓰이는 곳은 `getEchoScoreMultiplier`의 `ceil(subResReq/12.4)`뿐이고 60이든 70이든 5라서 점수 배율은 그대로.
    - `characterScoreRules.brant`(3코 공효 주옵 2개 + sword004 → 공효 가중치 1, 3코 공효 2개 → scoreComp -24)는 공효 주옵 개수와 무기만 보므로 동작 변화 없음.
    - `harmonySets` 유지 (arca도 Courage 5세트).
  - verina: `resReq` 200 → 220, `cost4MainStats` [크확, 크피] → [치유 보너스].
    - `isNeedCrit: false` 그대로. score sheet는 손대지 않음(부옵 가중치 critRate 1.0 / critDmg 0.5 유지). 즉 부옵 크리는 계속 점수를 받지만 4코 주옵 크확·크피는 이제 "주옵 무효(-10)"가 됨.
    - `harmonySets` 유지 (arca도 Rejuvent 5세트).
- 기존 테스트 중 옛 값을 단언하는 것은 없었음.

### 커밋 2 — `feat(frontend): 빌드 목표·게이지가 meta 값을 우선하도록 변경`
- `runtime/buildTargets.ts`에 `resolveBuildTarget(characterId, constell)` 추가. arca 스냅샷(`arca.generated.json`, 파서 무변경) 위에 meta/guide를 런타임 오버레이하는 유일한 지점이고, 패널·조건·목표 계산이 모두 이 함수를 거침(기존 `getBuildTargetProfile`은 이 함수로 대체). 각 variant는 원본 arca variant를 `source`에 보존.
- 공명 효율 목표: 모든 variant의 `baseline.resonanceBns` = `getCharacterMeta(id, 실제 돌파).resReq`. 게이지는 `getEnergyRegenTarget(data)`(= meta resReq)를 써서 arca가 없는 15명 + jinhsi / rover_aero도 목표가 표시됨(게이지는 UI 변경 없이 가능했음).
- 주옵 조건: 4코는 `meta.cost4MainStats`, 3코는 `meta.cost3MainStats`, 1코는 `${statType}Pct`만 허용(`isValidEchoMainOption`과 동일). arca의 main4Exact / main3 / main3Options 조합 조건은 조건 판정에서 빠짐. 레이아웃(코스트 구성)은 arca variant 그대로.
- 세트 조건: meta `harmonySets`에서 생성.
  - 첫 세트가 5세트형이면: 목록의 5세트형 세트 중 아무거나 ×5.
  - 첫 세트가 3세트형/1세트형(Fate, Dream, Crown, Law, Shadow, Adam)이면: 첫 세트 최대 효과 + 나머지 목록 세트의 2세트 효과로 남은 칸 채움 (3+2, 1+2+2).
  - arca에만 있는 세트(rover_aero Pilgrimage/Rejuvent, rover_spectro Light, qiuyuan/iuno/cantarella의 Clouds 5세트, chisa Fate3+Clouds2, galbrena Shadow3+Clawprint2)는 더 이상 조건을 충족하지 않음.
- 무기 조건: 장착 무기가 `guideWeapons`에 있으면 충족. 패널에는 장착 무기가 가이드 무기면 그 무기를, 아니면 `guideWeapons[0]`을 표시.
- 메인 에코 조건: arca가 메인 에코를 요구하던 variant만 유지하되 요구 에코를 `guideMainEcho`로 교체(lucilla R68→Z06, suisui R70→R71, 나머지는 동일). arca가 요구하지 않던 variant에는 새로 추가하지 않음.
- variant 자동 선택: meta 조건을 만족하는 variant 중 arca 주옵 패턴까지 일치하는 것을 우선, 없으면 만족하는 첫 variant, 없으면 첫 variant. (같은 레이아웃의 속공/속속은 이제 조건이 같아서, 어느 스탯 기준선을 쓸지는 arca 패턴으로 고름.)
- cartethyia 3돌 미만 43111: meta `cost3MainStats`가 비어 있어 3코 주옵은 무엇이든 조건 불충족. 자동 선택도 안 되고(44111이 제안됨) 수동 선택 시 "다름". 3돌부터 충족.
- 패널: variant 선택 목록에서 4코 주옵 표기 제거(이제 모두 같아서), 세트 표기를 `핵심 ×N + (파트너 / …) ×2` 형태로 축약, 공명 효율 "이잘키" 칸 툴팁 근거를 새 문구 `siteEnergy`(kr/en/jp/zh)로 표시.
- 테스트(`frontend/tests/build-targets.test.cjs`): 기존 14개 갱신 + 4개 추가.
  - ER 충돌 13명(hsin, jingran, xuanling, rebecca, lucy, mornye, chisa, zani, brant, carlotta, shorekeeper, rover_spectro, verina) 게이지·패널 목표 = meta.resReq, 전 캐릭터·오버라이드 돌파 포함. lynae C0 130 / C1 110.
  - rover_spectro Radiance×5 세트 충족(Light×5 불충족), shorekeeper 4코 크리 주옵 충족(arca HP%/치유 불충족), cartethyia 3코 기류 C0·C2 불충족 / C3 충족.
  - 전 캐릭터·전 레이아웃에서 "Detail 추천 세팅"(guideWeapons[0], guideMainEcho, meta 세트, meta 첫 유효 주옵)이 세 조건을 모두 충족(cartethyia 3돌 미만 43111 제외).

### 검증 (2026-12-09, worktree `.worktrees/meta-first/frontend`)
- `npm run build` 성공 (prerender 7페이지. 끝에 뜨는 vite dep-scan "server is being restarted" 로그는 커밋 2 변경 전(커밋 1만 적용한 상태) 빌드에서도 동일하게 출력됨. 추측: 새 node_modules 첫 실행 시 prerender가 띄운 vite 서버가 닫히며 나는 로그)
- `node --test tests/` 127/127 통과 (기존 123 + 신규 4)
- `npx tsc -p tsconfig.app.json --noEmit` 오류 22개 (기준선과 동일, 변경 파일에는 없음)
- `npm run lint` 196 errors / 5 warnings (기준선과 동일), 변경 파일만 eslint 돌리면 0건
- `npm run gen:arca -- --check` → up to date
- 화면 확인(vite dev, 로그인 없이): `/card/lucy` 게이지 125%·패널 렌더, `/card/sanhua` 게이지 100% 표시(패널은 미등록), `/card/cartethyia` 44111 제안.
- 전/후 비교표: [`meta-first-build-targets-table.md`](meta-first-build-targets-table.md) (develop f9703f6c 대비, 레포 밖 스크립트로 생성)
  - 점수: 61명 × 576개 고정 빌드(총 35,136개)의 에코 점수·최종 점수 비교 → 브랜트·벨리나 외 0건 변경.
    - brant: 3코 공% 주옵 에코가 -10점(주옵 무효). 최종 점수는 공효 요구치 270 기준으로 부족분 페널티가 커짐(예: 같은 빌드 238.7 → 223.7).
    - verina: 4코 크확/크피 주옵 에코 -10점, 4코 치유 보너스 +10점. 최종 점수는 공효 요구치 220 기준.
  - 조건: 추천 세팅이 세 조건을 모두 충족하는 (캐릭터·돌파·variant) 조합 19/80 → 79/80. 남은 1건은 cartethyia C0 43111(의도된 동작).

## Next
- [ ] 마스터 리뷰 후 develop에 merge (에이전트는 merge/push 하지 않음)
- [ ] 아래 Blockers의 질문에 대한 결정

## Blockers
마스터 결정이 필요한 것(구현은 보류):
1. arca가 없는 15명(rover_electro, suoming, buling, lumi, youhu, jianxin, sanhua, baizhi, chixia, mortefi, yuanwu, yangyang, aalto, taoqi, danjin)은 게이지에는 공효 목표가 나오지만 빌드 목표 패널은 계속 "미등록". 패널에 공효만 있는 표를 보여주려면 패널 구조 변경이 필요해서 하지 않음.
2. 패널 "산정 방식 · 출처 확인"에 arca 원문이 그대로 표시되어 조건과 어긋날 수 있음(원문은 수정하지 않음): `sourceEnergy`(예: shorekeeper "240 / 230[오류_사용시]" vs 목표 260), `sourceWeapon`(arca 무기 목록), `setText`(예: rover_spectro "빛나는 별"), `notes`(예: shorekeeper "크확/크피…", cartethyia "43111은 카멜 전무용"). 도움말 문구 `referenceHelp`("기준 무기는 원자료의 첫 번째 무기"), `policyHelp`("이잘키는 원자료 수치를 그대로"), `unregisteredHelp`("다른 사이트로 보완하지 않습니다"), 라벨 "기준 무기"도 공효·무기 조건에 대해서는 더 이상 정확하지 않음. 문구를 고칠지 결정 필요.
3. shorekeeper "오류(X78)" variant 2개는 유일한 차이였던 공효 230이 260으로 같아져 사실상 중복(남겨 둠). 제거 여부.

## Notes
- 남아 있는 arca 의존:
  - 레이아웃(코스트 구성)과 공효 외 스탯 기준선(공격력/HP/방어, 크확, 크피).
  - 준종결·종결 환산용 기준 장비: 기준 무기는 arca `weaponId`, 기준 메인 에코는 arca `mainEchoId`, 주옵은 arca가 허용하는 스탯일 때만 장착 주옵을 따르고 아니면 arca 기본값. 그래서 meta로는 유효하지만 arca 패턴 밖인 빌드(예: arca가 4코 크피만 적은 캐릭터의 4코 크확)는 조건은 충족하되 공격력/크피 목표는 arca 기준 그대로임.
    - 기준 무기가 가이드에 없는 경우: cartethyia 43111(sword003), calcharo(broadblade003), lingyang(gauntlet004). 조건은 가이드 무기로 충족되지만 공격력 목표는 arca 무기 기초 공격력으로 계산됨.
    - lucilla: 조건은 Z06(가이드)인데 환산 기준 에코는 R68(arca).
  - 세트 규칙의 표시 순서와 기본 기준 세트(arca 첫 규칙이 meta에서도 유효하면 그것을 먼저).
- 비교값은 기존대로 C0·R1 보정 스탯이고, 공효 목표만 실제 돌파의 meta 값(lynae C1 110 등)을 씀.
- "meta.harmonySets[0] ×5"는 3세트형/1세트형이 첫 세트인 8명(lucy, rebecca, chisa, qiuyuan, galbrena, iuno, augusta, phrolova)에서는 충족이 아님(3+2 / 1+2+2 구조 유지). 비교표의 추천 세팅은 이 구조로 만들었음.
- 관련 파일: `frontend/src/runtime/buildTargets.ts`, `frontend/src/datas/buildTargets/types.ts`, `frontend/src/components/features/Card/Stats/{BuildTargetPanel,CardStatGauges}.tsx`, `frontend/src/locales/buildTargets.ts`, `frontend/tests/build-targets.test.cjs`
- worktree: `.worktrees/meta-first` (node_modules 설치됨)
