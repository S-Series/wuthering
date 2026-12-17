---
task: dev-share-ocr
owner: claude
status: review
branch: feat/dev-share-ocr
updated: 2026-12-15
---

# /dev 화면 공유 OCR 테스트 페이지

## Goal
게임 창 공유 캡처(`useDisplayCapture`)를 실제 에코 OCR 경로로 단계별 확인할 수 있는 개발용 페이지를 `/dev/share-ocr`에 둔다.

## Done
- `frontend/src/pages/ShareOcrTest.tsx`, `ShareOcrTest.css` 추가, `/dev/share-ocr` 라우트·Dev 탭·SEO 제목 등록
- 흐름: 게임 창 공유 → "캡처 후 인식" → ① 캡처 프레임(해상도·용량, PNG 저장) ② `prepareOcrImage(source: "window")` 크롭 결과와 시간 ③ `recognizeEchoImage` 최종 결과(에코·COST·하모니·옵션, 원본 JSON)와 시간. 공유를 멈춘 뒤 "마지막 캡처 다시 인식" 가능
- 오류는 locale의 OCR 오류 문구 + `[오류 코드]`로 표시
- 테스트: `npx tsc -p tsconfig.app.json --noEmit` 새 오류 없음(기존 22개 그대로), eslint 통과, `vite build` 통과, `node --test tests/seo.test.mjs` 6/6 통과
- 브라우저 확인: getDisplayMedia를 캔버스 스트림으로 바꿔 공유·캡처·전처리 실패 메시지까지 확인

## Next
- [ ] 마스터가 실제 명조 창으로 에코 상세 화면을 캡처해 성공 경로(크롭·OCR 결과) 확인

## Blockers
없음

## Notes
- 실제 에코 스크린샷 샘플이 레포에 없어 성공 경로는 확인하지 못함
- 개발 전용 페이지라 기존 `/dev/live-ocr`처럼 한국어 문구를 직접 씀(locale 미등록)
