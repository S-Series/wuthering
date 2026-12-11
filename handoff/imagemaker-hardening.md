---
task: imagemaker-hardening
owner: claude
status: review
branch: fix/imagemaker-hardening
updated: 2026-12-11
---

# Imagemaker 보강: 이벤트 루프, 외부 요청 타임아웃, 페이로드 검증

## Goal
`backend/Imagemaker`의 렌더 엔드포인트가 이벤트 루프를 막지 않게 하고, 외부 에셋 요청에 타임아웃을 걸고, 경로·URL에 들어가는 페이로드 값을 검증한다. `backend/gateway`는 건드리지 않는다.

## Done
- (7beccf7e) `app/utils/image.py`: 외부 요청 5곳을 `fetch_image()`로 모음. 모두 `timeout=10`(`REQUEST_TIMEOUT`), `raise_for_status()` 적용. 기존에는 3곳(`draw_image`, `draw_rect_topleft_round`, `draw_icon`)에 타임아웃이 없었다. 필수 이미지 실패는 `ImageLoadError`로 올린다. `draw_image`/`draw_icon`/`draw_contain_image`는 기존처럼 실패를 출력만 하고 건너뛴다.
- (3a5e9410) `app/api/render.py`: `render_card`를 `async def`에서 일반 `def`로 변경(FastAPI 스레드풀에서 실행). `ImageLoadError`는 502 `{ "detail": "asset load failed" }`.
- (2b4b07f4) `app/services/payload_validation.py` 신규, `prepare_render_data` 첫 줄에서 호출. 위반 시 `PayloadError` → 422 `{ "detail": "<필드>: <사유>" }`. 렌더와 외부 요청은 시작하지 않는다.
  - id 패턴 `^[A-Za-z0-9_-]{1,64}$`: `character.id/elementType/mainStatType/attackType/weaponType`, `weapon.imgKey/statType`, `stats.statId[8]`, `stats.harmony[i][0]`, `namecard.rank`, `echoes[i].id/harmonyId/rank`, 에코 스탯의 `statId`. 빈 문자열·누락은 기존처럼 default 에셋.
  - `base.lang`은 `kr/en/jp/zh`만. `character.constell` 정수 0~6, `weapon.constell` 정수 0~5.
  - 길이: `stats.statId/statName/statValue/additionalValue` 정확히 8개, `weapon.stats`·`stats.score`·에코 `scores` 정확히 2개, `stats.harmony` 최대 10, `echoes` 최대 5, 에코 `stats` 최대 8.
  - 텍스트: 이름류 100자, `user.name` 200자, 수치 문자열 24자. `statColorHex`는 3/6자리 hex.
- (2b4b07f4) `tests/test_render_hardening.py`, `tests/conftest.py` 신규. `docs/SPEC.md`에 검증 규칙·오류 응답·테스트 방법 기재.
- 병렬 렌더 안전성 확인: `app/` 전체에 모듈 수준 캐시·가변 전역이 없다(`FONT_MAP`, `DEFAULT_LAYOUT`은 읽기만 함, 폰트·이미지는 호출마다 새로 연다, 페이로드는 요청별 dict). 그래서 락·세마포어는 넣지 않았다.
- 프론트 id 형식 확인(`frontend/src/datas`): 캐릭터 id, 무기 imgKey, element/weapon/type, stat id 22종, 하모니 id 38종, 에코 id 188종 모두 패턴에 맞는다. 프론트 코드는 바꾸지 않았다.
- 검증(2026-12-11, 로컬 Windows, Python 3.14.6, fastapi 0.156.7/starlette 1.7.0을 임시 venv에 설치, Pillow 12.3.0):
  - `pytest`: 44 passed.
  - `python -m py_compile` (변경 4개 파일): 통과.
  - 실제 렌더(네트워크로 R2 에셋 사용, 캐릭터 `lily`, 에코 5개): 수정 전/후 모두 2140x940 PNG, 픽셀 해시 동일(`933383b9192fe80a`). 수정 전 3.6초, 수정 후 3.87초.
  - 실제 uvicorn으로 HTTP 확인: 렌더 200(3.71초), 렌더 중 `GET /` 16회 최대 0.007초 응답, `character.id="../../x"` → 422, 원격 에셋이 없는 `rover_electro` → 502.

## Next
- [ ] 마스터: 리뷰 후 develop에 merge. Imagemaker 배포는 마스터가.
- [ ] `character/rover_electro/stand.png`, `C1.png`, `art.png`와 `character/rover_spectro/stand.png`가 에셋 호스트에서 404였다(2026-12-11 확인). `rover_spectro`는 id가 없을 때의 기본값이다. 이 캐릭터들의 렌더는 수정 전에는 500, 지금은 502로 실패한다. 에셋 업로드 또는 스탠드 이미지 누락 시 대체 처리 결정 필요.
- [ ] 게이트웨이(`renderUpstream.ts`)는 Imagemaker의 2xx 외 응답을 모두 502로 바꾼다. 422를 사용자에게 구분해서 보여주려면 게이트웨이 쪽 변경이 필요하다(이번 범위 아님).
- [ ] 테스트를 CI에 넣으려면 pytest와 httpx 설치가 필요하다. `requirements.txt`에는 추가하지 않았다. OCR 서버처럼 `requirements-ci.txt`를 둘지 결정 필요.

## Blockers
없음.

## Notes
- 검증하지 못한 것: 실제 배포 환경(Docker/Linux, requirements.txt의 고정 버전 Pillow 12.2.0 등)에서의 실행, `en/jp/zh` 언어 실제 렌더, 에코가 5개 미만인 실제 렌더(패딩 경로), 실제 타임아웃 발생 상황(테스트는 `requests.get`을 모킹). 시스템 Python에는 fastapi가 없어 그 환경에서는 API 테스트 2개가 실패한다(42 passed, 2 failed). 임시 venv에서는 전부 통과.
- 동시성: 일반 `def` 엔드포인트는 Starlette 스레드풀(기본 40 스레드)에서 돈다. 렌더 1건이 2140x940 RGBA 캔버스와 원격 이미지를 메모리에 올리므로 동시 요청이 많으면 메모리·CPU가 늘 수 있다. 게이트웨이가 사용자별 락·쿨다운을 걸고 있어 별도 세마포어는 넣지 않았다.
- 타임아웃은 요청당 10초다. 렌더 1건이 원격 이미지를 최대 약 14개 순차로 받으므로 호스트가 느리면 전체는 10초보다 길어질 수 있다.
- 지시 범위 밖에서 판단한 것:
  - `fetch_image`에 `raise_for_status()`를 일괄 적용. 선택 이미지는 이전에도 404 HTML 디코딩 실패로 건너뛰었으므로 결과는 같다.
  - `draw_rect_topleft_round`의 로컬 파일 열기 실패도 `ImageLoadError`(502)로 처리.
  - 경로에 들어가지 않는 값도 렌더러가 가정하는 형태로 제한(`statColorHex` 형식, `scores` 2개, `additionalValue`는 문자열, `namecard.score`는 숫자). 이 값들은 어긋나면 수정 전에도 500이 났다.
  - `echoes`가 5개를 넘으면 이전에는 앞 5개만 썼고 지금은 422다. 프론트는 `slice(0, 5)`로 보낸다.
- `user.name` 상한 200자는 게이트웨이의 멤버십 닉네임 상한(200)에 맞췄다. 프론트에서 닉네임 길이 제한은 찾지 못했다.
