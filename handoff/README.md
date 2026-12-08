# handoff/ — 에이전트 인수인계

Claude, Codex, Gemini가 작업을 주고받을 때 쓰는 폴더입니다. 규칙의 원본은 [`AGENTS.md` §5](../AGENTS.md#5-핸드오프-프로토콜-handoff)이고, 여기는 빠른 사용법입니다.

## 파일 규칙

- 작업 하나 = 파일 하나: `handoff/<작업-slug>.md` (영문 소문자·하이픈, 예: `ocr-capture.md`)
- 새 작업은 [`_TEMPLATE.md`](_TEMPLATE.md)를 복사해서 시작합니다.
- 파일은 작업 브랜치에서 코드와 함께 커밋되고, merge되면 `develop`에 기록으로 남습니다.

## front-matter 필드

| 필드 | 값 | 뜻 |
|---|---|---|
| `task` | 파일 이름과 같은 slug | 작업 식별자 |
| `owner` | `claude` \| `codex` \| `gemini` \| `master` | 지금 이 작업을 잡고 있는 쪽 |
| `status` | `todo` \| `in-progress` \| `blocked` \| `review` \| `done` | 진행 상태 |
| `branch` | 예: `feat/ocr-capture` | 작업 브랜치 (develop에서 분기) |
| `updated` | `YYYY-MM-DD` | 마지막 갱신일 |

## 상태 흐름

```
todo ──▶ in-progress ──▶ review ──▶ done
              │  ▲
              ▼  │
            blocked        (마스터 결정 대기)
```

- `in-progress`인 파일의 `owner`가 내가 아니면 건드리지 않습니다.
- `blocked`면 `## Blockers`에 무엇을 누구에게 기다리는지 적습니다.
- `review`는 커밋까지 끝나고 마스터의 확인·push를 기다리는 상태입니다.
- `done`은 마스터가 merge한 뒤에만 씁니다.

## 본문 섹션

- `## Goal` — 무엇을 왜 하는지 한두 줄
- `## Done` — 한 일, 커밋 해시, 돌린 테스트와 결과
- `## Next` — 다음 담당이 바로 시작할 수 있는 구체적 단계
- `## Blockers` — 막힌 점 (없으면 "없음")
- `## Notes` — 결정 사항, 참고 링크, 주의할 파일

## 지금 있는 작업 보기

```powershell
Select-String -Path handoff\*.md -Pattern '^(task|owner|status|branch):' | Format-Table Filename, Line
```
