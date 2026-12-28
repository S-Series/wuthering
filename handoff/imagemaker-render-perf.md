---
task: imagemaker-render-perf
owner: claude
status: review
branch: claude/project-thread-umq22y
updated: 2026-12-28
---

# Imagemaker 카드 렌더 속도 개선 (픽셀 동일)

## Goal
`backend/Imagemaker`의 카드 한 장 렌더 시간을 줄인다. 출력 픽셀은 하나도 바뀌지 않아야 한다. PNG 압축, 레이아웃, 폰트, 에셋은 건드리지 않는다. OCR과 게이트웨이는 범위 밖이다.

2026-12-28 오전에 같은 작업을 로컬 브랜치 `claude/project-thread-4kzkqi`에 커밋만 해 뒀다가 PC 디스크가 되돌아가면서 잃었다. 이 파일은 그 작업을 다시 만든 기록이다.

## Done
- (545ccfa2) `tests/bench_render.py`: 고정 페이로드(camellya, 에코 5개)를 네트워크 없이 렌더해 RGBA 픽셀 sha256과 렌더 시간 중앙값을 출력한다. 원격 에셋 요청은 `backend/assets`의 파일로 대신한다. `--threads N`은 동시 렌더의 해시가 같은지 본다.
- (3d8d459a, 532a4eaa) `app/utils/draw.py`: `draw_rect`와 축에 평행한 `draw_line`이 2140x940 전체 캔버스 오버레이 대신 도형과 테두리 여백만 덮는 오버레이를 만들어 그 위치에 합성한다. 좌표는 정수만큼만 옮긴다. 기울어진 선과 `draw_rounded_rect`는 전체 캔버스 방식 그대로다(렌더러가 쓰지 않는다).
  - 3d8d459a는 마스터가 GitHub Desktop에서 커밋한 작업 중간본이다. 이 중간본은 `x + w`를 옮긴 좌표로 다시 더해서, 실수 좌표 사각형이 드물게 1픽셀 어긋났다(무작위 4000개 중 6개, 카드 렌더는 영향 없음). 532a4eaa가 먼 쪽 모서리를 먼저 더한 뒤 옮기도록 고쳤다.
- (fb59b269) `app/utils/text.py`: 폰트 객체를 (경로, 크기)별로 캐시한다. 스레드별 캐시다. 폰트를 못 열면 기본 폰트로 대체하는 동작은 그대로이고 실패는 캐시하지 않는다.
- (24fa7f6a) `app/utils/image.py`:
  - `load_local_image`: 로컬 에셋의 디코딩한 RGBA를 경로와 파일 수정시각·크기로 캐시하고 매번 복사본을 돌려준다. 로컬 파일을 열던 5곳이 이 함수를 쓴다.
  - 원격 에셋은 내려받은 바이트를 LRU로 캐시한다. 합계 64MB 상한(`REMOTE_CACHE_MAX_BYTES`), 디코딩에 성공한 응답만 넣는다.
  - `requests.Session` 하나를 재사용한다. 타임아웃 10초와 `ImageLoadError` 처리는 그대로다.
  - 기존 테스트 2개는 `requests.get` 대신 세션의 `get`을 바꿔치기하도록 고쳤다. `tests/conftest.py`가 테스트마다 캐시를 비운다.
- `tests/test_render_perf.py` 신규(9개): 도형 오버레이가 전체 캔버스 방식과 같은 픽셀인지(무작위 1500개), 폰트 캐시, 원격 캐시의 재사용·LRU 상한·오류 응답 미저장, 로컬 캐시의 복사본·파일 교체 감지, 8스레드 동시 사용.
- 검증(2026-12-28, 로컬 Windows, Python 3.14.6, Pillow 12.3.0, 임시 venv에 fastapi 0.156.7/starlette 1.7.0/httpx):
  - 픽셀 sha256은 모든 단계에서 `d2a5b149beaa0d50b38f5b3bd0d4bf0c9e1a56d8835d905b7a2eb8ce6bd022eb`로 같다.
  - 렌더 중앙값(10회, 원격 요청은 로컬 파일로 대체): 수정 전 1338ms → draw 937ms → 폰트 877ms → 이미지 캐시 764ms.
  - 6스레드 동시 렌더 18장의 해시가 모두 같다.
  - `pytest`: 53 passed (수정 전 44).
  - `draw.py` 새 코드와 수정 전 코드를 무작위 사각형·선 30000개로 비교: 전부 같은 픽셀.

## Next
- [ ] 마스터: 리뷰 후 develop에 merge. Imagemaker 배포는 마스터가.
- [ ] 배포 후 Railway에서 실제 렌더 시간과 메모리를 확인한다.

## Blockers
없음. 이 PC의 git 푸시는 다른 계정(yrr416)으로 저장돼 있어 거절된다. 푸시는 마스터가 GitHub Desktop에서 한다.

## Notes
- 원격 에셋 캐시 때문에, R2에서 같은 URL의 파일을 바꾸면 렌더 서버를 재시작해야 반영된다. 새 파일을 반영하려면 `IMAGE_VERSION`을 올려도 된다(URL의 `?v=`가 바뀐다). 로컬 에셋은 파일이 바뀌면 바로 반영된다.
- 메모리: 원격 캐시는 최대 64MB. 로컬 디코딩 캐시는 상한이 없지만 `Imagemaker/assets`의 파일 수로 한정된다(199개를 전부 디코딩하면 약 58MB). 폰트 캐시는 스레드마다 (경로, 크기)별로 하나씩 생긴다(스레드풀 기본 40 스레드).
- 확인하지 못한 것:
  - 실제 네트워크에서의 시간. 측정은 원격 요청을 로컬 파일 읽기로 대체했으므로, 세션 재사용과 원격 캐시가 실제 R2 왕복에서 줄이는 시간은 재지 않았다.
  - 배포 환경(Docker/Linux, Pillow 12.2.0)에서의 픽셀 동일 여부와 속도.
  - `en/jp/zh` 언어, 에코가 5개 미만인 렌더.
  - `requests.Session`을 여러 스레드가 함께 쓰는 실제 동시 요청. 테스트는 세션의 `get`을 바꿔치기했다.
- 수정 전 시간 1338ms는 같은 세션에서 작업 전에 한 번 잰 값이다.
