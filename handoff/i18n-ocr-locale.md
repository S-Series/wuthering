---
task: i18n-ocr-locale
owner: master
status: review
branch: feat/i18n-ocr-locale
updated: 2026-12-10
---

# OCR 다국어 점검 + locale 정리

worktree: `.worktrees/i18n-ocr-locale` (develop `f9703f6c`에서 분기). push하지 않았습니다.

## Done

- **A. OCR 다국어 경로 점검** (코드 변경 없음). 결과는 아래 Notes.
- **B. OCR 텍스트 매칭 언어 안전화** (`637a1e1c`)
  - `frontend/src/api/ocr.text.ts` 추가: NFKC 정규화 키(`ocrNameKey`/`ocrLabelKey`, 글자만 남김), 언어별 스탯 라벨 키(`STAT_LABEL_KEYS`, `ALL_STAT_LABEL_KEYS` — `datas/stats.ts` 이름 + 인게임 라벨), Phantom 접두어 제거(`stripPhantomPrefix`).
  - `ocr.crosscheck.ts` `statKind`: 위 라벨 키 사용. `typeBns`는 에코 옵션이 아니므로 후보에서 제외.
  - `ocr.batch.resolve.ts` `matchEchoName`: 구분자(· ・ : -)·괄호·전각·"+25" 무시, Phantom 접두어(Phantom / 异相 / 異相 / 이상) 제거 후 재시도, 사이트 언어에서 실패하면 다른 언어 이름으로 재시도.
  - `ocr.match.ts`: `STAT_TEMPLATE_LANGS`(현재 `["kr"]`) + `statTemplates(lang, base)`. 템플릿 경로는 `public/ocr/<lang>/<statId>.png`.
  - 데이터 수정: `stats.ts` zh 5개(共鸣效率, 治疗效果加成, 气动/衍射/湮灭伤害加成)를 간체로. `echos.ts` H72 jp, H72N zh, W25N jp/zh 오기 수정, zh 번체 4개를 간체로(기계 변환, 게임 화면 미확인).
  - 테스트: `frontend/tests/ocr-i18n.test.cjs` 22개 추가.
- **C. 캐릭터·스탯 데이터 이름 보강** (`f034c97a`)
  - `datas/characters.ts`: 소문자 id 그대로였던 영어 이름을 표시용 이름으로, 비어 있던 jp/zh 이름 채움(총 77곳). `en` 값을 키로 쓰는 곳은 없음(Characters.tsx 검색에서만 사용).
  - `datas/stats.ts` `typeBns` en/jp/zh 채움.
- **D. 하드코딩된 한글 UI 문자열을 locale 사전으로 이전**
  - 사전(4개 언어): `common.footerNav`, `common.notFound`, `ocr.errors`/`ocr.errorFallback`, `card.echoPlaceholders`, `card.ocrEditor`, `card.guide`, `profile.login`/`recovery`/`edit`/`view`. 스키마는 `locale.schema.ts`.
  - 연결: Profile(Login, AccountRecovery, ProfileEdit, ProfileView), Footer aria-label, NotFound(`lang` prop, 앱에서는 `LocalizedNotFound`, prerender는 기본 kr 유지), CardGuideOverlay, EchoEditor placeholder, EchoOcrResultEditor.
  - OCR 오류: `api/ocr.errors.ts`(`OcrError` + 언어 없는 코드). `ocr.api/batch/browser/match/preprocess/regions.ts`, `echoOcr.helpers.ts`, `public/ocr/*.worker.js`가 코드를 던지고, `EchoOcrPanel`/`EchoBatchOcrDialog`가 `ocrErrorMessage()`로 표시 시점에 번역.
  - `characterCloudSync.api.ts`: 실패 결과에서 `message` 제거, `reason`만 반환. `CloudSyncManager`가 reason → 사전 문자열로 변환.
- **E. 남은 한글 하드코딩 정리** (D 커밋 `27f244ff` 이후)
  - `card.dragNotice`/`echoRows`/`breakthrough`/`imageManage`, `home.dayUnit` 추가(4개 언어). 연결: `EchoDragPerformanceNotice`, `EchoInventoryBoard`(착용/예비슬롯), `pages/Card/Character.tsx`(돌파 라벨), `pages/Card/index.tsx`(드래그 안내 제목, 이미지 관리 버튼), `pages/Home.tsx`(남은 시간의 "일").
  - `utils/seasonUtils.ts` `RemainingTime.text` → `timeText`(일 단위 표기는 화면에서 붙임).
  - `locales/constellNotes.ts` 추가: `characterConstellStats.ts`의 한글 조건 문구 92종 중 77종을 en/jp/zh로 번역. `tooltipContent.ts`가 `constellNoteText()`로 표시. 데이터 파일은 그대로.
- **F. 첫 방문 시 브라우저 언어 자동 선택** (마스터 요청, 2026-12-10)
  - `frontend/src/utils/detectLang.ts`: 저장된 `LastLang`이 있으면 그 값, 없으면 `navigator.languages[0]`(ko→kr, ja→jp, zh*→zh, 그 외→en). `navigator`가 없거나(prerender) `navigator.webdriver`가 true이거나 UA가 봇·미리보기(Googlebot, bingbot, Yeti, Daum, DuckDuckBot, Baiduspider, Yandex, facebookexternalhit, Twitterbot, Slackbot, Discordbot, kakaotalk-scrap, headless 등)이면 kr 유지.
  - `stores/appStore.tsx` 초기 언어가 위 함수를 사용. 테스트 `frontend/tests/detect-lang.test.cjs` 5개.
  - `document.documentElement.lang`은 `seo/PageSeo.tsx`가 이미 선택 언어에 맞춰 바꾸고 있음(/about, /guide, /guide/scoring, /privacy, /terms는 항상 ko). 변경하지 않음.
  - 검증: tsc 22 errors, eslint 196 errors(둘 다 develop과 동일), build 성공, `node --test tests/` 150/150, `node --test tests/seo.test.mjs` 통과.
- **검증 (E 커밋 시점, D 커밋 때도 같은 결과)**
  - `npx tsc -p tsconfig.app.json --noEmit`: 22 errors (develop과 동일, 줄 번호만 이동)
  - `npx eslint .`: 196 errors (같은 시점에 메인 체크아웃 develop에서 잰 값도 196, 파일별 차이 없음)
  - `npm run build`: 성공
  - `node --test tests/`: 145/145, `npm run test:ocr`: 63/63, `npm run test:cloud`: 3/3

## Next

- en/jp/zh 실제 에코 상세 스크린샷으로 아래 "스크린샷 필요" 항목 확인.
- en/jp/zh 스탯 라벨 템플릿을 넣으려면 `public/ocr/<lang>/`에 kr과 같은 17개 파일을 두고 `ocr.match.ts`의 `STAT_TEMPLATE_LANGS`에 언어를 추가.
- `public/flag-zh.png` 추가 (Navbar가 참조하지만 파일이 없음).
- 돌파 조건 문구 중 번역하지 않은 15종(한글 스킬명만 있어 공식 en/jp/zh 명칭 확인 필요, 다른 언어에서도 한글로 표시됨): 꿈내음/꿈결에 숨 쉬는 향기/꿈의 안식처(릴리 계열 4종), 종막·종말, 영원한 피어남, 합일 모드/합일 증폭(2종), 여우의 별자리, 전자기 모드 전도 이상, 금쇄의 계약자, 침습하는 음·황천길·타오르는 양·인도, 영혼 습격·성천 유랑·황천의 축복, 경연·이매망량, Ultimate Tactics 전도 이상 5스택. 번역은 `locales/constellNotes.ts`에 항목을 추가하면 됨.
- 남은 한글: `ocr.browser.ts` 진행 단계 문자열("모델 로딩"/"문자 인식"/"완료", `/dev`의 LiveOcr에서만 표시), `firebase.ts`·`authStore.tsx`의 내부 오류 메시지 3개, `tooltipTarget.ts`의 "Language · 언어" 같은 병기 제목 3개, `App.tsx`의 개인정보처리방침/이용약관 제목(해당 페이지가 한국어 전용).
- `tooltipContent.ts`, `CardStatGauges.tsx`, `GlobalNoticePopup.tsx`, `buildTargets.ts`는 사전 파일 밖에 있지만 이미 4개 언어가 들어 있어 옮기지 않았음.

## Blockers

- 기존 방문자는 `LastLang`이 이미 저장돼 있어 자동 선택의 영향을 받지 않음. 봇 목록에 없는 크롤러가 en-US로 렌더링하면 영어 UI로 볼 수 있음.

## Notes

### A. OCR 다국어 점검 결과

- 실제 경로: `prepareOcrImage`(preprocess.worker) → `requestOcrBatch`(Paddle) + `recognizeBrowserOcr`(tesseract) + `matchOcrImages`(match.worker) → `resolveBatchOcr`. `RETOUCH_LIST`/`textsToStats`, `ocr.vision.ts`, `requestOcrByUrl`, 백엔드 `/ocr` + `labels.json`은 이 경로에서 쓰이지 않음.
- 전처리: 프로필은 화면 비율로만 고름(프로필의 language 값은 쓰이지 않음). 16:9는 영어 스크린샷에서 딴 좌표, 나머지는 한국어 스크린샷 좌표. 앵커는 "COST" 라벨 이미지. → 스크린샷 필요: 모든 언어에서 "COST"가 그대로 표시되는지, 행 배치가 같은지.
- 스탯 행: 4개 언어 이름 전부와 대조. zh는 데이터가 번체·일본 한자라 共鸣效率, 气动/衍射/湮灭伤害加成, 治疗效果加成가 실패하던 것을 B에서 수정.
- 숫자: NFKC 적용으로 전각 숫자·％·소수점 쉼표 처리됨. "。"나 "·"가 소수점으로 읽히는 경우는 처리 없음 → 스크린샷 필요.
- COST: `cost\s*[:·]?\s*([134])` + 단독 숫자, 주옵션 행에서도 추정. → 스크린샷 필요: 라벨 문구 확인만.
- 에코 이름: B에서 수정. 짧은 CJK 이름은 임계값 0.7에서 허용 오차가 작음 → 스크린샷 필요: 임계값 조정.
- Phantom 접두어: en "Phantom:", zh "异相·", jp "異相・"는 웹에서 확인. kr "이상"은 공략 글에서만 확인(게임 화면 미확인).
- 이미지 템플릿: 스탯 라벨 템플릿은 kr만 있음(17개). 다른 언어는 이미지 투표 없이 텍스트 OCR만으로 판정. 하모니 아이콘 매칭은 언어와 무관.
- 엔진: tesseract `kor+eng`/`eng`/`jpn+eng`/`chi_sim+eng`, Paddle `korean`/`en`/`japan`/`ch`(간체). en/jp/zh 인식 품질은 스크린샷 없이는 미확인.
- OCR 서버 `OCR_MAX_LOADED_LANGS=2`: 3개 이상 언어가 섞여 들어오면 엔진이 내려갔다 다시 로드됨(지연). 코드/환경변수로 조정 가능, 스크린샷 불필요.
- 추측: Imagemaker는 zh에 NotoSansTC를 쓰는데 데이터는 간체라 일부 글자가 빠질 수 있음. 렌더 결과 확인 필요.

### 확인하지 못한 이름

- `constellNotes.ts`: 데이터에 영어로 적힌 스킬명은 jp/zh에서도 영어 그대로 둠(공식 jp/zh 스킬명 미확인). 속성·스킬 종류 용어는 `stats.ts` 표기를 따름.

- `echos.ts` zh 기계 변환 4개: 无铭探索者, 炉芯机骸, 共鸣回响·冠顶苍隼, 蚀脊龙.
- `characters.ts` hsin의 kr "여우의 별자리"는 이상해 보이지만 그대로 둠.
- Phantom kr 접두어 "이상".
- C에서 채운 jp/zh 캐릭터 이름 중 최근 캐릭터(sigrika, luuk_herssen, denia, suisui)는 웹 검색 결과 기준이며 게임 화면으로 확인하지 않음.
