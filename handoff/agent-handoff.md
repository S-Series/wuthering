---
task: agent-handoff
owner: master
status: review
branch: chore/agent-handoff
updated: 2026-12-08
---

# 멀티 에이전트 핸드오프 구조 세팅

## Goal
Claude·Codex·Gemini가 같은 레포에서 규칙을 공유하고 작업을 파일로 주고받을 수 있게 기본 구조를 만든다.

## Done
- `AGENTS.md`: 공통 규칙(스택, 빌드·테스트 명령, 브랜치·커밋 규칙, 핸드오프 프로토콜, worktree 사용법)
- `CLAUDE.md`(`@AGENTS.md`), `GEMINI.md`, `.gemini/settings.json`(`context.fileName`): 각 에이전트가 AGENTS.md를 읽도록 연결
- `docs/SPEC.md`: 엔드포인트·환경변수 이름·OCR 파이프라인 요약
- `handoff/README.md`, `handoff/_TEMPLATE.md`
- 테스트: 문서만 추가해서 해당 없음

## Next
- [ ] 마스터 확인 후 `develop`에 merge, push
- [ ] 진행 중인 게임 창 캡처 작업(`feat/share-game-window`)도 handoff 파일로 정리할지 결정

## Blockers
없음

## Notes
- worktree 위치: `.worktrees/<slug>` (`.gitignore`에 `/.worktrees/` 추가. develop merge 전까지는 이 PC의 `.git/info/exclude`로도 제외해 둠)
