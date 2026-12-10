---
task: i18n-ocr-locale
owner: claude
status: in-progress
branch: feat/i18n-ocr-locale
updated: 2026-12-10
---

# OCR 다국어 점검 + locale 정리

worktree: `.worktrees/i18n-ocr-locale` (develop `f9703f6c`에서 분기)

## Done

- **A. OCR 다국어 경로 점검** (코드 변경 없음). 결과는 아래 Notes.
- **B. OCR 텍스트 매칭 언어 안전화**
  - `frontend/src/api/ocr.text.ts` 추가: NFKC 정규화 키(`ocrNameKey`/`ocrLabelKey`, 글자만 남김), 언어별 스탯 라벨 키(`STAT_LABEL_KEYS`, `ALL_STAT_LABEL_KEYS` — `datas/stats.ts` 이름 + 인게임 라벨), Phantom 접두어 제거(`stripPhantomPrefix`).
  - `ocr.crosscheck.ts` `statKind`: 위 라벨 키 사용. `typeBns`는 에코 옵션이 아니므로 후보에서 제외.
  - `ocr.batch.resolve.ts` `matchEchoName`: 구분자(· ・ : -)·괄호·전각·"+25" 무시, Phantom 접두어(Phantom / 异相 / 異相 / 이상) 제거 후 재시도, 사이트 언어에서 실패하면 다른 언어 이름으로 재시도.
  - `ocr.match.ts`: `STAT_TEMPLATE_LANGS`(현재 `["kr"]`) + `statTemplates(lang, base)`. 템플릿 경로는 `public/ocr/<lang>/<statId>.png`.
  - 데이터 수정: `stats.ts` zh 5개(共鸣效率, 治疗效果加成, 气动/衍射/湮灭伤害加成)를 간체로. `echos.ts` H72 jp, H72N zh, W25N jp/zh 오기 수정, zh 번체 5개를 간체로(기계 변환, 게임 화면 미확인).
  - 테스트: `frontend/tests/ocr-i18n.test.cjs` 22개 추가. `npm run test:ocr` 63/63 통과. `npx tsc -p tsconfig.app.json --noEmit` 22 errors(기준선과 동일).

## Next

## Blockers

## Notes
