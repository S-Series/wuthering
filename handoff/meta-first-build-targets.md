---
task: meta-first-build-targets
owner: claude
status: in-progress
branch: feat/meta-first-build-targets
updated: 2026-12-09
---

# 빌드 목표·게이지를 characterMeta/guide 우선으로 변경

## Goal
마스터 결정: characterMeta(와 guide)가 모든 곳의 기준이다. 게이지·빌드 목표 패널에서 arca와 meta가 같은 것을 정의하면 meta를 쓴다.
예외로 브랜트·벨리나는 먼저 meta 값을 arca 값으로 바꾼 뒤 동일하게 meta 우선을 적용한다.

## Done
- 커밋 1: 브랜트·벨리나 meta 값을 arca 기준으로 갱신 (`frontend/src/datas/characters.meta.ts`)
  - brant: `resReq` 260 → 270, `cost3MainStats` [공효, 용융, 공%] → [공효, 용융]. `subResReq` 60 유지, `harmonySets` 유지(arca도 Courage 5세트).
  - verina: `resReq` 200 → 220, `cost4MainStats` [크확, 크피] → [치유 보너스]. `harmonySets` 유지(arca도 Rejuvent 5세트).
  - 테스트: `npm run build` 성공, `node --test tests/` 123/123 통과 (기존 테스트 중 옛 값을 단언하는 것은 없었음).

## Next
- [ ] 커밋 2: 빌드 목표·게이지 meta 우선 적용

## Blockers
없음

## Notes
- worktree: `.worktrees/meta-first`
