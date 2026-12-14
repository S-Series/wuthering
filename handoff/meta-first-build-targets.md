---
task: meta-first-build-targets
owner: master
status: review
branch: feat/meta-first-build-targets
updated: 2026-12-09
---

# 게이지는 characterMeta 우선, 이잘키 패널은 arca 우선

## Goal
마스터 결정(2026-12-09, 2차): **이잘키 기능(빌드 목표 패널 "육성 단계 목표" — 이잘키/준종결/종결, 조건, variant)은 arca 원자료를 우선한다.** characterMeta 우선은 패널 밖(카드 게이지의 공명 효율 목표, 점수, 툴팁)에만 적용한다.
예외로 브랜트·벨리나는 meta 값을 arca 값으로 맞춘다(커밋 1, 유지).
arca에 없는 15명은 패널에 사이트 기준 공명 효율만 임시 목표로 보여 준다.

## Done
### 커밋 1 — a4b3e89d `feat(frontend): 브랜트·벨리나 meta 값을 arca 기준으로 갱신` (유지)
- `frontend/src/datas/characters.meta.ts`
  - brant: `resReq` 260 → 270, `cost3MainStats` [공효, 용융, 공%] → [공효, 용융]. `subResReq` 60 유지.
  - verina: `resReq` 200 → 220, `cost4MainStats` [크확, 크피] → [치유 보너스]. score sheet는 손대지 않음.
- 점수 영향: 61명 × 576개 고정 빌드 비교에서 브랜트·벨리나만 변경(상세는 [`meta-first-build-targets-table.md`](meta-first-build-targets-table.md)의 Score diff 부분. 그 파일의 조건 비교 부분은 무효 — 파일 맨 위 주의 참고).

### 커밋 2 — b6a1f8b4 `feat(frontend): 빌드 목표·게이지가 meta 값을 우선하도록 변경` (되돌림)
- 패널 조건·공효 기준선까지 meta/guide로 덮어쓰던 `resolveBuildTarget` 오버레이. 마스터 결정과 달라 커밋 3에서 되돌림.

### 커밋 3 — 8e3a1bb0 `revert(frontend): 빌드 목표 패널의 meta 우선 오버레이 되돌림`
- `git revert --no-commit b6a1f8b4` 후 handoff 파일 2개만 b6a1f8b4 상태로 남기고 커밋. 이 시점의 `frontend/`는 develop(f9703f6c) + 커밋 1과 완전히 같음(`git diff f9703f6c 8e3a1bb0 -- frontend`는 characters.meta.ts만 나옴).

### 커밋 4 — `feat(frontend): 게이지 공효는 meta 기준, arca 없는 캐릭터는 사이트 기준 임시 목표 표시`
- 게이지(패널 밖): `CardStatGauges`의 공명 효율 목표 = `getEnergyRegenTarget(data)` = `getCharacterMeta(id, 실제 돌파).resReq`. 61명 전원에 목표가 표시됨(arca 없는 15명, arca에 공효 수치가 없는 jinhsi·rover_aero 포함). 다른 게이지는 무변경.
- 패널(arca 있는 45명 + 릴리): develop과 동일. `getBuildTargetProfile(id)`는 arca/릴리 프로필이 있으면 그 객체를 그대로 반환.
- arca 없는 15명(rover_electro, suoming, buling, lumi, youhu, jianxin, sanhua, baizhi, chixia, mortefi, yuanwu, yangyang, aalto, taoqi, danjin):
  - `runtime/buildTargets.ts`의 `getBuildTargetProfile(id, constell)`이 프로필이 없을 때 릴리와 같은 `sourceKind: 'provisional'` 프로필을 생성해 반환(`siteStandard: true`, variant 1개, `baseline: { resonanceBns: meta.resReq(실제 돌파) }`). 릴리의 임시 목표 경로를 그대로 타므로 장비 조건 없음, 준종결·종결 없음, 표시 이름 "이잘키 (임시)".
  - 패널 변경은 최소: `siteStandard`면 행을 공명 효율 1개만 표시(릴리는 HP + 공효), 근거 문구를 `siteSource`("사이트 기준 · 아카라이브 원자료 아님")로, 상세 설명을 `siteHelp`로 표시. 릴리는 기존 문구(`provisionalSource`/`provisionalHelp`) 그대로.
  - 타입: `BuildTargetBaseline`의 provisional 쪽에 `siteStandard?: true` 추가.
- 문구(kr/en/jp/zh): `siteSource`, `siteHelp` 추가. `unregisteredHelp`의 첫 문장만 수정 — "원문에 없는 캐릭터·수치는 미등록" → "원문에 없는 수치는 미등록… 원문에 없는 캐릭터는 사이트 기준 공명 효율만 임시로 표시". 이 문구는 arca 캐릭터의 "산정 방식 · 출처 확인"에도 나오므로 그 텍스트 한 줄은 develop과 다름(수치·조건·판정은 동일).
- 테스트(`frontend/tests/build-targets.test.cjs`): b6a1f8b4에서 추가·수정한 meta 우선 패널 테스트는 revert로 모두 제거(develop 14개 복원). 그 위에:
  - 수정 1: "Arca profiles come only from the 45 snapshot entries…" — arca 없는 캐릭터는 `undefined` 대신 `provisional` + `siteStandard` 프로필, arca 캐릭터는 `arcaBuildTargetBaselines[id]`와 같은 객체임을 단언.
  - 추가 3: 게이지 공효 = meta.resReq(충돌 13명 값 고정, 전 캐릭터·오버라이드 돌파, lynae C0 130 / C1 110, jinhsi·rover_aero) / 패널 공효 = arca 값 유지(hsin 125, jingran 125, xuanling 130, rebecca 130, lucy 130, mornye 240, chisa 130, zani 130, carlotta 130, rover_spectro 120, shorekeeper 240·오류 230, lynae C1에서도 130) / arca 없는 15명은 공효만 있는 임시 목표 = meta.resReq, 릴리는 기존 프로필 유지.

### 검증 (2026-12-09, worktree `.worktrees/meta-first/frontend`)
- `npm run build` 성공 (prerender 7페이지)
- `node --test tests/` 126/126 통과 (develop 123 + 신규 3)
- `npx tsc -p tsconfig.app.json --noEmit` 오류 22개 (기준선과 동일, 변경 파일에는 없음)
- `npm run lint` 196 errors / 5 warnings (기준선과 동일), 변경 파일만 eslint 돌리면 0건
- `npm run gen:arca -- --check` → up to date
- 패널 전/후 비교(레포 밖 스크립트, develop f9703f6c의 `frontend/src`를 `git archive`로 꺼내 같은 입력으로 실행): 프로필이 있는 46명(arca 45 + 릴리) × 돌파(0, meta 오버라이드 돌파, 6) × 빌드(빈 빌드 + variant별 기준 장비 / 마지막 세트 규칙 / 세트 없음 / 4코 다른 주옵 / 3코 공효 / 부옵 추가 / 무기 없음) = 1,149 케이스에서 프로필 객체, 자동 선택 variant, 모든 variant의 단계 목표·조건·판정(JSON 직렬화)이 develop과 차이 0건.
- 점수: 커밋 3·4는 `characters.meta.ts`와 점수 코드(`characterData.helpers.ts`, `scoreSetEffects.ts` 등)를 건드리지 않고, 점수 코드는 `runtime/buildTargets.ts`를 import하지 않음 → b6a1f8b4 대비 점수 변화 없음(점수 재계산 스크립트는 다시 돌리지 않았고, diff와 import 관계로 확인).
- 화면 확인(vite dev, 로그인 없이, 빈 빌드):
  - `/card/sanhua`: 게이지 112.8% / 100%, 패널 "이잘키 (임시) · 달성", 공명 효율 한 줄(100%), 각주 "사이트 기준 · 아카라이브 원자료 아님".
  - `/card/hsin`: 게이지 100% / 120%(meta), 패널 공명 효율 125%(arca), variant 목록에 4코 주옵 표기 복원.
  - `/card/shorekeeper`: 게이지 177% / 260%(meta), 패널 240%(arca), "오류 장착" variant 2개 유지.
  - 콘솔 오류는 "Login required"와 EchoSlot setState 경고뿐(추측: 기존부터 있던 것. 이번 변경 파일과 무관한 위치).

## Next
- [ ] 마스터 리뷰 후 develop에 merge (에이전트는 merge/push 하지 않음)

## Blockers
없음. 이전 Blockers 3개는 마스터 답변으로 정리됨:
1. arca 없는 15명 패널 표시 → 보여 줌(커밋 4).
2. 도움말 문구 → 이잘키 패널은 arca 우선이므로 원문 그대로 유효. `unregisteredHelp` 첫 문장만 15명 표시와 모순되지 않게 수정.
3. 파수인 "오류" variant → 패널이 arca 기준으로 돌아가 240 / 230으로 다시 구분됨. 그대로 둠.

## Notes
- **의도된 불일치**: 게이지 공효 목표(meta)와 패널 이잘키 공효(arca)가 다른 캐릭터가 있음.
  - 상시(11명): hsin 120 vs 125, jingran 120 vs 125, xuanling 125 vs 130, rebecca 125 vs 130, lucy 125 vs 130, mornye 260 vs 240, chisa 135 vs 130, zani 125 vs 130, carlotta 110 vs 130, shorekeeper 260 vs 240(오류 230), rover_spectro 130 vs 120. (원래 충돌 13명 중 brant·verina는 커밋 1로 일치.)
  - 돌파 시(6명): lynae C1+ 110 vs 130, iuno C1+ 110 vs 130, zhezhi C1+ 120 vs 130, yinlin C2+ 110 vs 120, calcharo C2+ 110 vs 130, encore C2+ 110 vs 120.
  - 그 외: lucilla·phrolova는 arca 공효가 0이라 develop 게이지 목표는 0%였고 이제 100%. jinhsi·rover_aero는 arca에 공효 수치가 없어 게이지 목표가 없었고 이제 110 / 130(패널에는 여전히 공효 목표 없음).
- arca 스냅샷에 캐릭터가 추가되면 `buildTargetBaselines`가 우선하므로 사이트 기준 임시 프로필은 자동으로 대체됨.
- `getBuildTargetProfile`은 이제 항상 프로필을 반환함. 패널의 "미등록" 전용 화면 분기(`!profile || variants.length === 0`)와 런타임의 `if (!profile)` 가드는 남겨 두었지만 현재 데이터로는 도달하지 않음.
- 관련 파일: `frontend/src/runtime/buildTargets.ts`, `frontend/src/datas/buildTargets/types.ts`, `frontend/src/components/features/Card/Stats/{BuildTargetPanel,CardStatGauges}.tsx`, `frontend/src/locales/buildTargets.ts`, `frontend/tests/build-targets.test.cjs`
- worktree: `.worktrees/meta-first` (node_modules 설치됨)
