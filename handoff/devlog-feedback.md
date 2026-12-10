---
task: devlog-feedback
owner: master
status: review
branch: feat/devlog-feedback
updated: 2026-12-10
---

# 개발일지 피드백 미조치 항목 처리

## Goal
개발일지 피드백 중 남은 항목 처리: (A) 버그 3건 재확인, (B) 클라우드 동기화 "선택한 캐릭터" 범위 추가, (C) 결정 대기 4건 조사.

## Done
- (c8eebdb5) 게이트웨이 `PUT /api/character-data/selected` 추가. `data`의 각 키를 기존 `merge_character_cloud_data` RPC로 캐릭터 단위 병합. 새 SQL 마이그레이션 없음.
- (0eb743d9) 프론트 클라우드 동기화 확인창에 현재/선택/전체 범위 라디오 + 체크박스 다중 선택 추가. 선택 병합 로직은 `frontend/src/stores/cloudSyncSelection.ts`, 테스트는 `frontend/tests/cloud-sync-selection.test.cjs`. kr/en/jp/zh 문자열 추가.
- 테스트 (worktree에서 실행):
  - frontend `npx tsc -p tsconfig.app.json --noEmit`: 오류 22개 (기준선과 동일, 변경 파일에는 없음)
  - frontend `npx eslint` (변경 파일 대상): 오류 0
  - frontend `npm run build` 성공 후 `node --test tests/`: 129 통과 / 0 실패
  - gateway `npx tsc --noEmit`: 오류 0, `npm run test:traffic`: 전부 PASS
  - 개발 서버에서 업로드 확인창의 범위 전환·캐릭터 목록(61명)·선택 수 표시 확인. 로그인이 필요한 실제 업로드/내려받기 요청은 실행하지 않음 (`.env` 없음).
- (54bf0bdf) 화면에 남은 "Av." 두 곳을 "Tv."로 통일.
- 순수 서포터 등급 기준 -150pt: `frontend/src/runtime/characterRank.ts`에 대상(파수인·벨리나·모니에)과 상수 150을 두고, 총점 등급 판정 5곳(카드 화면, 캐릭터 목록, 홈, 프로필, 렌더 요청)에 적용. 점수 자체와 개별 에코 등급 기준은 그대로. Imagemaker는 프론트가 보낸 등급을 쓰므로 변경 없음. 테스트 `frontend/tests/character-rank.test.cjs`. 적용 후 tsc 22(기준선), 변경 파일 eslint 0, 빌드 후 `node --test tests/` 132 통과.
- 갈브레나·구원 기초 스탯 임시값(10000/500/1000)을 encore.moe 90레벨 값으로 교체: 갈브레나 10300/462/1112, 구원 12237/375/1197 (`frontend/src/datas/characterStats.ts`). 깨진 테스트 없음(132 통과), tsc 22.
- 갈브레나·구원의 빠진 노드 보너스를 encore.moe 스킬 트리 기준으로 채움: 갈브레나 atkPct 12, 구원 atkPct 12·critRate 13.0. 노드 값은 `runtime/characterData.helpers.ts:267,342` 한 경로로만 더해짐. 132 통과, tsc 22.
- A 재확인 (코드 변경 없음)
  - A1 세부 스펙 미갱신: 이미 고쳐짐. `stores/characterDataStore.tsx:208-210`이 `characterData`/`harmonySet` 변경마다 재계산하고, 에코 수정은 전부 새 객체를 만드는 패치(`runtime/characterData.helpers.ts:58-129`)를 거침.
  - A2 OCR 수동값 고정: 이미 고쳐짐. OCR 결과 창(`Echo/Ocr/EchoBatchOcrDialog.tsx:42-50`)은 실행마다 새로 마운트되고, 편집기는 `key={selection.id}`(같은 파일 146행)로 항목마다 초기화됨.
  - A3 웨일 엑박: 코드로 확정 불가. 후보와 확인 방법은 Notes.

## Next
- [ ] 마스터: 게이트웨이를 프론트보다 먼저 배포 (구버전 게이트웨이에서는 "선택한 캐릭터" 업로드가 404로 실패하며 데이터는 바뀌지 않음)
- [ ] 마스터: 로그인 상태에서 선택 업로드/내려받기 실제 동작 확인
- [ ] 마스터: C 항목 4건 결정 (보고 참조)


## Blockers
없음

## Notes
- `Card/index.tsx`에는 CloudSync 중복 UI가 없음. `openCloudSync()` 호출만 남아 있음 (339, 439행).
- 선택 업로드는 캐릭터 수만큼 RPC를 순차 호출함. 중간 실패 시 저장된 id 목록을 응답에 담고, 프론트는 그만큼만 캐시에 반영한 뒤 부분 실패를 알림.
- 선택 내려받기는 전체 스냅샷을 한 번 받아 고른 캐릭터만 `replaceCharacterData`로 교체함. 클라우드에 없는 캐릭터는 건너뜀.
- A3 후보: 캐릭터 이미지는 `pub-….r2.dev`(Cloudflare R2 공개 개발 URL)의 PNG를 일반 `<img>`로 불러옴. picture/avif 폴백, crossOrigin, CSP 없음. 응답에 `Cache-Control` 헤더가 없고 stand.png 한 장이 약 583KB.
  - 추측: (1) r2.dev 속도 제한(429) (2) 웨일 내장 광고 차단/세이프 브라우징이 r2.dev 도메인을 차단. 웨일 개발자 도구 Network 탭에서 해당 요청의 상태(429 / blocked)를 보면 구분 가능.
