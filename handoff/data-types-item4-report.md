# data-types item 4: 추천 빌드 데이터 불일치 리포트

- 작성: claude, 2026-12-09, 브랜치 `refactor/data-types`
- **데이터는 바꾸지 않음.** 이 문서는 사실 목록과 제안이며, 어느 값을 맞출지는 마스터가 결정.
- 비교 대상 (60명, `CHARACTER_IDS` 기준):
  - `characters.meta.ts`: `harmonySets`, `cost4MainStats`, `cost3MainStats`, `resReq`/`subResReq` (0돌 기준 `getCharacterMeta(id, 0)`)
  - `characters.guide.ts`: `guideWeapons`, `guideMainEcho`
  - arca 빌드 타깃 (`arcaBuildTargetBaselines`, 45명): `weaponId`, `sets`/`setRules`, variants의 `main4`/`main3`/`main3Options`/`allowed3`, `mainEchoId`, `baseline.resonanceBns`
- 생성 방법: Vite SSR로 실제 모듈을 읽어 비교하는 일회성 스크립트 (레포에 넣지 않음). 표의 집합 비교는 arca variants 전체의 합집합 기준.

## 0. 필드별 사용처 (누가 읽는가)

| 필드 | 읽는 코드 | 용도 |
|---|---|---|
| `meta.harmonySets` | `pages/Card/Detail.tsx` | 추천 세트 표시 (화면 전용) |
| `meta.cost4MainStats`, `meta.cost3MainStats` | `pages/Card/Detail.tsx`, `runtime/echoMainOption.helpers.ts` (`isValidEchoMainOption` → `characterData.helpers.ts` 점수 계산, `echoOptions.helpers.tsx` 옵션 표시) | 추천 주옵 표시 + **점수 계산에서 "유효 주옵" 판정** |
| `meta.resReq` | `characterData.helpers.ts` (`calcFinalScore` 공효 부족 감점), `tooltipContent.ts` (캐릭터 툴팁 "권장 공명 효율") | **점수 계산** + 툴팁 |
| `meta.subResReq` | `characterData.helpers.ts` (`getEchoScoreMultiplier`의 공효 부옵 개수) | **점수 계산** |
| `guide.guideWeapons` | `pages/Card/Character.tsx` (추천 무기 표시·정렬), `pages/Card/Detail.tsx` (추천 무기 목록) | 화면 전용 |
| `guide.guideMainEcho` | `pages/Card/Detail.tsx` (추천 메인 에코) | 화면 전용 |
| arca `weaponId` (+ variant `weaponId`) | `runtime/buildTargets.ts` (`getTierTargets` 기준 공격력, `createTargetReference`, `getTargetConditions.weapon`) | 빌드 목표치·조건 판정 |
| arca `sets`/`setRules` (+ variant `setRules`) | `runtime/buildTargets.ts` (`getTargetConditions.set`) | 빌드 조건 판정 |
| arca `main4`/`main4Exact`/`main3`/`main3Options`/`allowed3`/`main1` | `runtime/buildTargets.ts` (`matchesMainOptions`, `createTargetReference`) | variant 선택·조건 판정 |
| arca `mainEchoId` | `runtime/buildTargets.ts` (`matchesMainOptions`, `getSuggestedVariant`, `createTargetReference`) | variant 선택·목표치 |
| arca `baseline.resonanceBns` | `runtime/buildTargets.ts` (등급 목표), `components/features/Card/Stats/CardStatGauges.tsx` (공효 게이지 목표선), `BuildTargetPanel.tsx` | 빌드 목표치·게이지 |

같은 개념(추천 무기, 메인 에코, 세트, 주옵, 공효)이 화면/점수(meta·guide)와 빌드 목표(arca)에서 따로 관리되고 있어, 한 화면 안에서 서로 다른 값이 보일 수 있음 (예: 캐릭터 툴팁 "권장 공명 효율 120%"와 공효 게이지 목표 125).

## 불일치 목록

### 1. 추천 무기: guide.guideWeapons[0] ↔ arca.weaponId (4건)

| 캐릭터 | guide (순서대로) | arca | 비고 | arca 원문 |
|---|---|---|---|---|
| changli (장리) |  | sword002(솟아오르는 화염) | guide 목록에 없음 | 솟아오르는 화염[전무], 천년의 회류[상시], 야귀의 신념[튜닝] |
| calcharo (카카루) | broadblade006(에너지 절단), broadblade001(푸른 물결의 빛) | broadblade003(태평성대) | guide 목록에 없음 | 태평성대, 청룡의 천장, 푸른 물결의 빛, 가을의 무늬 |
| encore (앙코) | rectifier007(잊혀진 피안의 슬픈 악장), rectifier002(꼭두각시의 손), rectifier107(청음) | rectifier002(꼭두각시의 손) | guide 2순위 | 꼭두각시의 손, 옥수 비단, 파도의 기록, 청음 |
| lingyang (능양) |  | gauntlet004(불빛의 심판) | guide 목록에 없음 | 불빛의 심판[젠니], 팔방의 천추[상리요], 물결의 파동[상시], 천상의 나선[4성] |

### 2. 메인 에코: guide.guideMainEcho ↔ arca variant.mainEchoId (2건)

| 캐릭터 | guide | arca |
|---|---|---|
| suisui (수수) | R71(만와뢰 · 잔해,4c) | R70(봉정계유,3c) |
| lucilla (루실라) | Z06(공명의 메아리 · 명식 · 허무의 신,4c) | R68(글로모스,3c) |

### 3. 메인 에코 cost ↔ arca 레이아웃 첫 칸 cost (3건)

| 캐릭터 | guide 메인 에코 | arca 레이아웃 |
|---|---|---|
| suisui (수수) | R71(만와뢰 · 잔해,4c) | 레이아웃 33111 |
| lucilla (루실라) | Z06(공명의 메아리 · 명식 · 허무의 신,4c) | 레이아웃 34311 |
| phoebe (페비) | W71(카피타네우스,3c) | 레이아웃 43311 |

### 4. 메인 에코의 세트 ↔ 추천 세트 (2건)

| 캐릭터 | guide 메인 에코 | 에코 세트 | meta.harmonySets에 있음 | arca.sets에 있음 |
|---|---|---|---|---|
| suisui (수수) | R71(만와뢰 · 잔해,4c) | Heart(악을 씻어내는 마음), Lamp(황천길을 밝히는 등불) | X | X |
| rover_spectro (방랑자 (회절)) | H73N(악몽 · 애곡하는 아익스,4c) | Radiance(영원의 광채) | O | X |

### 5. 하모니 세트: meta.harmonySets ↔ arca.sets/setRules (14건)

| 캐릭터 | meta.harmonySets | arca setRules | meta에만 | arca에만 | 1순위 다름 |
|---|---|---|---|---|---|
| hsin (여우의 별자리) | Vigil(꿈으로 세상을 비추는 마음), Thunder(울려퍼지는 뇌음) | Vigil×5 | Thunder | — |  |
| rebecca (레베카) | Adam(꿈을 깨뜨리는 망령의 악몽), Thunder(울려퍼지는 뇌음), Memories(마음을 엮은 꿈의 그림자), Tunes(끊임없는 잔향) | Adam×1+Memories×2+Tunes×2 | Thunder | — |  |
| lucy (루시) | Adam(꿈을 깨뜨리는 망령의 악몽), Light(빛나는 별), Radiance(영원의 광채), Leap(역광 속 눈부신 서약), Revelation(흐르는 금빛 속 진리의 답), Memories(마음을 엮은 꿈의 그림자), Tunes(끊임없는 잔향) | Adam×1+Memories×2+Tunes×2 | Light, Radiance, Leap, Revelation | — |  |
| denia (데니아) | Foam(오색찬란한 거품), Memories(마음을 엮은 꿈의 그림자) | Memories×5 \| Foam×5 | — | — | O |
| lynae (린네) | Leap(역광 속 눈부신 서약), Revelation(흐르는 금빛 속 진리의 답) | Leap×5 | Revelation | — |  |
| chisa (치사) | Fate(운명을 붕괴시키는 현), Veil(어둠의 장막), Eclipse(빛을 삼키는 해) | Fate×3+Veil×2 \| Fate×3+Eclipse×2 \| Fate×3+Clouds×2 | — | Clouds |  |
| qiuyuan (구원) | Law(만물의 숨결에 비롯된 울림), Gale(스쳐가는 바람), Sound(함의의 소리를 따라), Pilgrimage(영광이 깃든 바람), Welkin(끝없는 하늘) | Clouds×5 \| Law×3+Welkin×2 \| Law×3+Pilgrimage×2 \| Law×3+Gale×2 | Sound | Clouds | O |
| galbrena (갈브레나) | Shadow(불타는 깃털을 펼친 사냥꾼의 그림자), Rift(솟구치는 용암), Star(긴 여정을 떠나는 별), Foam(오색찬란한 거품) | Shadow×3+Clawprint×2 \| Shadow×3+Rift×2 | Star, Foam | Clawprint |  |
| iuno (유노) | Crown(영광의 칼날로 만들어진 왕관), Gale(스쳐가는 바람), Welkin(끝없는 하늘), Pilgrimage(영광이 깃든 바람), Sound(함의의 소리를 따라) | Clouds×5 \| Crown×3+Welkin×2 \| Crown×3+Pilgrimage×2 \| Crown×3+Gale×2 | Sound | Clouds | O |
| cantarella (칸타렐라) | Veil(어둠의 장막) | Veil×5 \| Clouds×5 | — | Clouds |  |
| rover_aero (방랑자 (기류)) | Welkin(끝없는 하늘) | Pilgrimage×5 \| Rejuvent×5 | Welkin | Pilgrimage, Rejuvent | O |
| zhezhi (절지) | Empyrean(하늘의 합주곡), Frost(야밤의 서리), Clouds(떠오르는 구름) | Empyrean×5 \| Clouds×5 | Frost | — |  |
| yinlin (음림) | Thunder(울려퍼지는 뇌음), Empyrean(하늘의 합주곡), Clouds(떠오르는 구름) | Empyrean×5 \| Clouds×5 | Thunder | — | O |
| rover_spectro (방랑자 (회절)) | Radiance(영원의 광채) | Light×5 | Radiance | Light | O |

### 6. 4코 주옵: meta.cost4MainStats ↔ arca variants main4 합집합 (38건)

| 캐릭터 | meta | arca | meta에만 | arca에만 |
|---|---|---|---|---|
| hsin (여우의 별자리) | critRate, critDmg | critDmg | critRate | — |
| jingran (경연) | critRate, critDmg | critDmg | critRate | — |
| qingxiao (청초) | critRate, critDmg | critRate | critDmg | — |
| suisui (수수) | healBns, hpPct, critDmg |  | healBns, hpPct, critDmg | — |
| xuanling (양양 · 현령) | critRate, critDmg | critDmg | critRate | — |
| lucilla (루실라) | critRate, critDmg | critDmg | critRate | — |
| rebecca (레베카) | critRate, critDmg | critRate | critDmg | — |
| lucy (루시) | critRate, critDmg | critRate | critDmg | — |
| denia (데니아) | critRate, critDmg | critDmg | critRate | — |
| hiyuki (히유키) | critRate, critDmg, atkPct | critDmg | critRate, atkPct | — |
| sigrika (시그리카) | critRate, critDmg | critRate | critDmg | — |
| luuk_herssen (루크 헤르센) | critRate, critDmg | critDmg | critRate | — |
| aemeath (에이메스) | critRate, critDmg | critDmg | critRate | — |
| mornye (모니에) | defPct, healBns, critDmg | defPct | healBns, critDmg | — |
| lynae (린네) | critRate, critDmg | critDmg | critRate | — |
| chisa (치사) | critRate, critDmg | critDmg | critRate | — |
| qiuyuan (구원) | critRate, critDmg | critDmg | critRate | — |
| galbrena (갈브레나) | critRate, critDmg | critRate | critDmg | — |
| iuno (유노) | critRate, critDmg | critDmg | critRate | — |
| augusta (아우구스타) | critRate, critDmg | critRate | critDmg | — |
| phrolova (플로로) | critRate, critDmg | critDmg | critRate | — |
| lupa (루파) | critRate, critDmg | critRate | critDmg | — |
| chiaccona (샤콘) | critRate, critDmg | critDmg | critRate | — |
| zani (젠니) | critRate, critDmg | critRate | critDmg | — |
| cantarella (칸타렐라) | critRate, critDmg | critRate | critDmg | — |
| brant (브랜트) | critRate, critDmg | critRate | critDmg | — |
| phoebe (페비) | critRate, critDmg | critDmg | critRate | — |
| carlotta (카를로타) | critRate, critDmg | critRate | critDmg | — |
| shorekeeper (파수인) | critRate, critDmg | hpPct, healBns | critRate, critDmg | hpPct, healBns |
| xiangliyao (상리요) | critRate, critDmg | critDmg | critRate | — |
| zhezhi (절지) | critRate, critDmg | critRate | critDmg | — |
| changli (장리) | critRate, critDmg | critRate | critDmg | — |
| yinlin (음림) | critRate, critDmg | critDmg | critRate | — |
| jiyan (기염) | critRate, critDmg | critRate | critDmg | — |
| rover_havoc (방랑자 (인멸)) | critRate, critDmg | critDmg | critRate | — |
| verina (벨리나) | critRate, critDmg | healBns | critRate, critDmg | healBns |
| calcharo (카카루) | critRate, critDmg | critDmg | critRate | — |
| lingyang (능양) | critRate, critDmg | critRate | critDmg | — |

### 7. 3코 주옵: meta.cost3MainStats ↔ arca main3/main3Options/allowed3 합집합 (4건)

| 캐릭터 | meta | arca | meta에만 | arca에만 |
|---|---|---|---|---|
| suisui (수수) | resonanceBns, hpPct | resonanceBns | hpPct | — |
| sigrika (시그리카) | aeroBns, atkPct, resonanceBns | resonanceBns, atkPct | aeroBns | — |
| cartethyia (카르티시아) |  | aeroBns | — | aeroBns |
| brant (브랜트) | resonanceBns, fusionBns, atkPct | resonanceBns, fusionBns | atkPct | — |

### 8. 공명 효율: meta.resReq(0돌) ↔ arca baseline.resonanceBns (17건)

| 캐릭터 | meta resReq | arca ER 목표 | arca 원문(앞 60자) |
|---|---|---|---|
| hsin (여우의 별자리) | 120 (sub 20) | 125 | 120 ~ 125 |
| jingran (경연) | 120 (sub 20) | 125 | 120 ~ 125 |
| xuanling (양양 · 현령) | 125 (sub 25) | 130 | 125 ~ 130 |
| lucilla (루실라) | 100 (sub 0) | 0 | 0 |
| rebecca (레베카) | 125 (sub 25) | 130 | 125 ~ 130 |
| lucy (루시) | 125 (sub 25) | 130 | 125 ~ 130 |
| mornye (모니에) | 260 (sub 50) | 240 | 240 |
| chisa (치사) | 135 (sub 35) | 130 | 130 |
| phrolova (플로로) | 100 (sub 0) | 0 | 0 |
| zani (젠니) | 125 (sub 25) | 130 | 125~130 |
| rover_aero (방랑자 (기류)) | 130 (sub 30) | 없음(조건부/미기재) | 150[피증+공%] / 200[피증+공효] |
| brant (브랜트) | 260 (sub 60) | 270 | 270[최소 250] |
| carlotta (카를로타) | 110 (sub 30) | 130 | 130 |
| shorekeeper (파수인) | 260 (sub 50) | 240 / 230 | 240 / 230[오류_사용시] |
| jinhsi (금희) | 110 (sub 10) | 없음(조건부/미기재) | 유효옵 |
| rover_spectro (방랑자 (회절)) | 130 (sub 30) | 120 | 120 |
| verina (벨리나) | 200 (sub 50) | 220 | 220 ~ |

### 9. arca 데이터가 없는 캐릭터 (15명)

suoming (쇄명), rover_electro (방랑자 (전도)), buling (복링), lumi (루미), youhu (유호), jianxin (감심), sanhua (산화), baizhi (설지), chixia (치샤), mortefi (모르테피), yuanwu (연무), yangyang (양양), aalto (알토), taoqi (도기), danjin (단근)

### 10. arca와 무관한 내부 불일치·빈 값

| 항목 | 내용 |
|---|---|
| `guideWeapons`가 빈 배열 (10명) | changli, lingyang, baizhi, chixia, mortefi, yuanwu, yangyang, aalto, taoqi, danjin. Detail의 추천 무기 영역이 비고, Character.tsx 추천 표시가 없음. changli·lingyang은 arca 무기가 있음. |
| guide 메인 에코 세트가 `meta.harmonySets`에 없음 (2명) | suisui: R71(Heart/Lamp) ↔ meta Song. lumi: W75N(Thunder/Empyrean) ↔ meta Clouds (arca 없음). |
| `meta.cost3MainStats`가 빈 배열 (1명) | cartethyia. `isValidEchoMainOption`에서 3코 주옵이 전부 "무효"로 판정됨. arca는 43111 레이아웃에서 aeroBns 3코를 허용. 추측: 44111 전용으로 비워둔 것일 수 있으나, 3코를 낀 빌드는 점수에서 감점됨. **실제 데이터 버그 후보.** |
| 돌파 오버라이드 주석과 값이 다름 (item 5 작업 중 발견) | `characterMetaOverrides`: lynae 주석 "6돌"인데 1돌부터 적용, calcharo 주석 "1돌"인데 2돌부터 적용. 값은 그대로 둠. |

## 읽는 법 / 해석 메모

- **6번(4코 주옵) 38건 중 32건은 의도된 차이로 보임**: meta는 "유효 주옵 허용 목록"(점수 판정용)이고 arca `main4`는 원문 레이아웃의 "정확한 추천"이라 meta ⊇ arca가 자연스러움. 실제로 충돌하는 것은 **shorekeeper(arca hpPct/healBns ↔ meta 크리), verina(arca healBns ↔ meta 크리)** 2건, 그리고 suisui(arca 레이아웃 33111이라 4코 없음), mornye/hiyuki(meta에 추가 허용값)뿐.
- **8번(공효)**: lucilla·phrolova의 arca 0과 meta 100(서브 0)은 둘 다 "요구 없음"이라 의미상 같음. rover_aero·jinhsi는 arca가 조건부/비수치라 비교 불가. 나머지 13건은 실제 수치가 다르며 사용자에게 다른 숫자가 보임(툴팁 vs 게이지/목표).
- **2·3번(메인 에코)**: suisui·lucilla는 arca가 3코 메인 에코 빌드(33111, 34311)를 쓰고 guide는 4코 메인 에코를 추천. phoebe는 반대(guide 3코 W71, arca 43311). 빌드 자체가 다른 것이라 어느 쪽이 맞는지 데이터만으로 판단 불가.

## 제안: 필드별 소유권 (마스터 결정 필요)

| 개념 | 제안 소유자 | 이유 | 따라오는 작업 (데이터 수정은 별도 작업) |
|---|---|---|---|
| 추천 무기 목록 | `guide.guideWeapons` | 화면 표시용 순서 있는 목록이고 60명 모두 대상. arca는 45명뿐이고 원문 파싱 결과. | arca `weaponId`는 "목표치 계산용 기준 무기"로만 쓰고, 테스트로 `arca.weaponId ∈ guideWeapons` 확인. 1번 4건 + 빈 목록 10명 정리. |
| 추천 메인 에코 | `guide.guideMainEcho` | 화면 표시 기준. arca `mainEchoId`는 "특정 variant의 필수 조건"이라 의미가 다름. | arca가 mainEchoId를 지정할 때 guide와 다르면 의도된 예외인지 표시(주석 또는 예외 목록 + 테스트). suisui·lucilla·phoebe 확인. |
| 추천 세트 | `meta.harmonySets` (표시) / arca `setRules` (조건 판정) 분리 유지 | arca는 3+2·1+2+2 같은 개수 규칙이 있어 표현력이 더 큼. meta는 arca 없는 15명 때문에 계속 필요. | 테스트로 "arca.sets ⊆ meta.harmonySets"(또는 예외 목록) 확인. 5번 14건 정리. 장기적으로 meta를 `setRules` 형태로 바꾸고 arca가 있으면 거기서 생성하는 방안. |
| 4코/3코 주옵 | `meta.cost4MainStats`/`cost3MainStats` (허용 목록) | 점수 계산이 이 값을 씀. arca `main4/main3`는 정확한 레이아웃이라 역할이 다름. | 규칙: arca 값 ⊆ meta 값. 현재 위반 3건: shorekeeper·verina(4코), cartethyia(3코, meta가 빈 배열). sigrika·brant·suisui·mornye·hiyuki는 meta가 더 넓은 경우라 규칙상 문제 없음. |
| 권장 공명 효율 | **하나로 통일 필요** | 지금은 점수/툴팁(meta.resReq)과 게이지/목표(arca ER)가 다른 숫자를 보여줌. | 안 A: arca ER이 있으면 그 값을 쓰고 meta.resReq는 arca 없는 캐릭터용 기본값으로만. 안 B: meta.resReq를 기준으로 하고 arca ER은 "원문 값"으로만 표시. 어느 쪽이든 점수가 바뀌므로 공지·점수 재계산(noticeScoreRefresh) 필요. |

## 다음 단계 후보 (모두 데이터/점수가 바뀌는 작업이라 이번 리팩터 범위 밖)

1. 마스터가 위 소유권을 정하면, 일관성 테스트(`tests/`에 node 테스트)를 먼저 추가하고 현재 위반은 예외 목록으로 고정.
2. 예외 목록을 하나씩 데이터 수정으로 줄임 (점수 영향이 있는 resReq/주옵은 공지 버전과 함께).
