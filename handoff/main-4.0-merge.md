---
task: main-4.0-merge
owner: claude
status: review
branch: develop
updated: 2026-12-23
---

# main의 4.0 업데이트를 develop에 병합

## Goal
main에만 있던 4.0 커밋(9189bc3e: 안나·루시엘, 전용 무기, 신규 에코·화음)을 develop에 합치고 충돌을 해결한다.

## Done
- (d9372d81, 마스터 커밋) develop(cf6c321c)에 origin/main 병합. 텍스트 충돌 1곳: `frontend/src/runtime/characterData.helpers.ts`의 화음 세트 계산. develop의 `add()` 구조를 유지하고 main의 "내일을 품은 맹세 5세트는 공명 효율/10, 최대 25%" 규칙을 옮김. 기준 공명 효율은 main과 같이 화음 세트를 뺀 값(`resonanceBeforeHarmony`).
- (후속 커밋) 충돌 표시는 없었지만 develop의 데이터 형식과 맞지 않던 main 쪽 추가분을 고침:
  - `datas/ids.ts`: `CHARACTER_IDS`에 `lucielle`, `anna` 추가
  - `datas/characterStats.ts`: `CritRate`·`CritDmg`·`ResonanceBns`·`typeBns` → `critRate`·`critDmg`·`resonanceBns`·`elementBns`·`attackTypeBns`
  - `datas/weaponStats.ts`: `pistol010`, `rectifier013`의 `value`/`statType` → `subStats`
  - `datas/characterScoreSheet.ts`: develop에서 없앤 `maxResCount` 두 줄 제거
  - `tests/build-targets.test.cjs`: Arca 데이터가 없는 캐릭터 수 15 → 17
- 확인: `npx tsc -p tsconfig.app.json --noEmit` 오류 22개(병합 전 develop과 같은 수), `node --test tests/*.test.cjs` 전부 통과(main이 추가한 4.0 테스트 3개 포함), `npm run build` 통과, `npm run test:seo` 6/6 통과.

## Next
- [ ] 마스터가 확인 후 push

## Blockers
없음

## Notes
- 병합 커밋 d9372d81만으로는 타입 오류와 테스트 실패가 남는다. 후속 커밋까지 있어야 통과한다.
- main은 에코 점수 보정에 `maxResCount`(루시엘 2, 안나 3)를 쓰지만 develop은 `subResReq / 12.4` 올림으로 계산한다(루시엘 5, 안나 3). 루시엘 점수 보정이 main과 다를 수 있음. 확인하지 않음.
- 카드 화면에서 4.0 캐릭터를 브라우저로 직접 열어 보지는 않음.
