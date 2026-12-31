# Discord 봇 "미쿠봇" (첫 버전)

여러 서버에서 쓰는 공개 봇이다. 상시 접속 프로세스 없이, Discord가 보내는 HTTP 요청을
기존 게이트웨이가 받아 처리한다(Interactions Endpoint 방식).

## 들어 있는 기능

| 기능 | 사용법 | 비고 |
| --- | --- | --- |
| 캐릭터 정보 | `/character name:` (한국어 `/캐릭터`) | 추천 화음, 주옵션, 공명 효율 목표, 추천 무기, 메인 에코, 스킬 우선순위. 이름 자동완성 |
| 최신 업데이트 | `/update` (한국어 `/업데이트`) | 사이트 공지의 가장 최근 글 |
| 업데이트 알림 | `npm run discord:announce` | 공지 채널에 글을 올리고, `--publish`로 팔로우한 서버에 전달 |

응답 언어는 사용자의 Discord 언어를 따른다(한국어, 일본어, 중국어, 그 외 영어).
로그인 연동, 스펙 요약, 스펙 이미지는 아직 없다.

## 구조

- `backend/gateway/src/routes/discord.ts`: `POST /api/discord/interactions`. Ed25519 서명 검증, PING 응답.
- `backend/gateway/src/wuwa-bot/commands.ts`: 명령 정의와 응답 생성.
- `backend/gateway/src/wuwa-bot/data.generated.ts`: 프런트 데이터에서 뽑아낸 캐릭터, 공지 데이터(자동 생성).
- `backend/gateway/scripts/wuwa-bot/`: 데이터 생성, 명령 등록, 공지 전송 스크립트. 서버에는 배포되지 않는다.

게이트웨이는 `backend/gateway`만 배포되어 `frontend/`를 읽을 수 없다. 그래서 캐릭터 데이터나
공지를 고치면 아래 명령으로 생성 파일을 다시 만들어 함께 커밋해야 봇에 반영된다.

```
cd backend/gateway
npm run discord:generate   # 생성
npm run discord:check      # 생성 파일이 최신인지 확인
npm run test:discord       # 라우트 테스트
```

게이트웨이의 전역 요청 제한은 IP 기준이라 Discord 요청에는 맞지 않는다. 이 경로는 전역 제한에서
빼고 Discord 유저 기준(분당 20회, 메모리 보관)으로 따로 제한한다. 자동완성은 제한하지 않는다.

## 환경 변수

| 이름 | 넣는 곳 | 용도 |
| --- | --- | --- |
| `DISCORD_PUBLIC_KEY` | 게이트웨이(Railway) | 요청 서명 검증. 비밀값은 아니다. 없으면 이 경로만 503을 돌려준다 |
| `DISCORD_APPLICATION_ID` | 스크립트를 돌리는 PC의 `.env` | 명령 등록 |
| `DISCORD_BOT_TOKEN` | 스크립트를 돌리는 PC의 `.env` | 명령 등록, 공지 전송. 비밀값. 게이트웨이에는 넣지 않는다 |
| `DISCORD_ANNOUNCE_CHANNEL_ID` | 스크립트를 돌리는 PC의 `.env` | 공지를 올릴 채널 |
| `DISCORD_GUILD_ID` | 선택 | 주면 그 서버에만 명령을 등록한다(테스트용, 즉시 반영) |

## 처음 켜는 순서

1. Discord Developer Portal에서 앱을 만들고 Public Key, Application ID, Bot Token을 확인한다.
2. 게이트웨이에 `DISCORD_PUBLIC_KEY`를 넣고 이 코드를 배포한다.
3. 포털의 Interactions Endpoint URL에 `https://<게이트웨이 도메인>/api/discord/interactions`를 넣는다.
   Discord가 PING을 보내 확인하므로 2번이 먼저 끝나 있어야 저장된다.
4. `npm run discord:register`로 명령을 등록한다. 먼저 `DISCORD_GUILD_ID`를 줘서 테스트 서버에서 확인하는 것을 권한다.
5. 봇을 서버에 초대한다. 설치 범위는 `applications.commands`, 공지 전송까지 쓰려면 `bot`도 필요하다.

## 업데이트 알림

```
npm run discord:announce -- --dry-run            # 보낼 내용만 확인
npm run discord:announce -- --lang kr --publish  # 최신 공지를 올리고 팔로우한 서버에 전달
npm run discord:announce -- --post 18            # 특정 공지
```

- 다른 서버에 전달하려면 채널이 공지 채널이어야 하고, 그러려면 서버가 커뮤니티 서버여야 한다.
- 봇에게 그 채널의 메시지 보내기 권한이 필요하다.
- 다른 서버는 그 채널을 팔로우하면 된다(그쪽 서버의 웹훅 관리 권한 필요).
- 지금은 수동 실행이다. 같은 공지를 두 번 실행하면 두 번 올라간다.

## 확인이 필요한 것

- 속성과 무기 타입 이름(4개 언어)은 사이트 사전에 없어 `commands.ts`에 직접 적었다. 표기를 확인해 달라.
- 원본 데이터에 번역이 빈 이름이 있다. 빈 칸은 영어, 없으면 한국어로 채워서 보여 준다.
- 실제 Discord와 연결한 테스트는 아직 하지 않았다(앱이 없음). 서명 검증과 응답 형식은 로컬 테스트로만 확인했다.
