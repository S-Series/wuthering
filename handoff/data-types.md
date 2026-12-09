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
1. EchoId를 실제 키 유니온으로 좁힘
2. 에코 cost 조회를 `echoById` 인덱스로 통합
6. 사용하지 않는 필드·타입 제거
3. CharacterStat 키를 StatId 규칙으로 통일, `typeBns` 튜플 분리

## Done
- (진행 중)

## Next
- [ ] 위 항목 순서대로 진행

## Blockers
없음

## Notes
- 변경 전/후 계산 결과 스냅샷을 비교해 동일함을 확인한다.
