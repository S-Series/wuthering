---
task: share-live-echo
owner: claude
status: review
branch: develop
updated: 2026-12-23
---

# 화면 공유 중 에코 자동 인식(실시간 입력)

## Goal
게임 창을 공유한 채 게임에서 에코를 하나씩 넘기면, 캡처·OCR 요청 버튼을 누르지 않아도 에코가 자동으로 인식되어 쌓이게 한다.

## Done
- `EchoOcrPanel`에 "자동 인식" 토글 추가(공유 중에만 보임). 켜면 약 1초마다 공유 프레임을 캡처해 브라우저 안에서 에코 영역을 자르고(`prepareOcrImage`), 자른 이미지가 직전 확인과 같아 화면이 멈췄고 마지막으로 인식한 에코와 다를 때만 OCR(`/api/ocr` 포함 기존 경로)을 부른다.
- 인식 결과는 기존 대기열(최대 10장)에 결과와 함께 들어가고, 같은 에코(에코·COST·화음·옵션이 같음)는 한 번만 들어간다. 같은 에코가 반복되면 확인 간격을 최대 8초까지 늘린다.
- "OCR 요청"을 누르면 기존 일괄 확인 창이 열리고, 이미 인식된 에코는 다시 요청하지 않는다(`EchoBatchOcrDialog`의 `known`).
- `echoOcr.helpers.ts`: `recognizeEchoImage`에서 자른 이미지를 받는 `recognizePreparedEcho`를 분리.
- `echoOcr.live.ts`: 화면 비교(`signatureDiff`), 결과 키(`echoResultKey`), 기준값. 테스트 `tests/ocr-live.test.cjs`.
- UI: 공유 미리보기 위에 쌓인 에코를 작은 타일(에코 아이콘, 수동 캡처는 프레임)로 보여 주고 ×로 뺄 수 있음. 자동 인식이 켜지면 버튼이 채워진 노란색과 깜빡이는 점으로 바뀌고, 개수 배지가 추가될 때 잠깐 강조됨.
- Beta 토글: Navbar(상단 바, 사이드바)에 "Beta" 버튼 추가. `appStore`의 `isBeta`/`toggleBeta`, localStorage `wuthering.beta`에 저장. 꺼져 있으면(기본) "자동 인식" 버튼이 보이지 않고 자동 인식도 돌지 않는다. 게임 창 공유와 수동 캡처는 Beta와 상관없이 그대로다.
- locale 4개 언어에 `shareLive`, `liveHint`, `liveRecognizing` 추가.
- 확인: `npx tsc -p tsconfig.app.json --noEmit` 오류 22개(기존과 같음), 바꾼 파일 eslint 오류 없음(기존 경고 2개), `npm run test:ocr` 통과, 가짜 화면 스트림으로 토글 켜기/끄기, 안내 문구, 에코 화면이 아닐 때 조용히 넘어가는 것, 끄면 확인이 멈추는 것까지 브라우저에서 확인.

## Next
- [ ] 마스터가 실제 명조 창으로 확인: 에코를 넘길 때 한 번씩만 추가되는지, 화면 전환 중에 잘못된 결과가 들어오지 않는지
- [ ] 실제 화면에서 기준값(`LIVE_SETTLED_DIFF`, `LIVE_SAME_DIFF`)이 맞는지 보고 조정

## Blockers
없음

## Notes
- 실제 에코 스크린샷과 OCR 서버 주소(.env)가 없어 인식 성공 경로와 일괄 확인 창의 `known` 경로는 실행해 보지 못함.
- 에코 영역 자르기가 프레임마다 워커와 OpenCV를 새로 올려서, 테스트 환경에서는 한 번 확인에 3~4초가 걸렸다. 반응이 느리면 워커를 재사용하도록 바꿀 수 있다.
- 방식은 마스터 답을 받기 전에 추천안으로 진행함: 자동으로 슬롯에 바로 쓰지 않고, 기존 일괄 확인 창을 거친다.
