# 외부 의존 — Table Order

Bolt는 작업 단위(Unit) 하나 이상을 설계부터 코드와 테스트까지 끝내는 한 번의 만들기 묶음이다. 이 문서는 Bolt를 막을 수 있는 바깥 일(외부 API, 데이터, 승인, 다른 팀)을 적는다.

입력: `bolt-plan.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md`(외부 연동 없음, 로컬 실행만), `aidlc/spaces/default/intents/261228-table-order-app/inception/practices-discovery/team-practices.md`.

## 바깥 의존

없다. 결제, 인증, 외부 API, 다른 팀의 넘겨받기, 승인 대기가 모두 범위 밖이다. 모든 작업은 이 저장소 안에서 AI 개발자가 하고 사람이 승인한다.

## 설치해야 하는 도구와 패키지

바깥 일은 아니지만 Bolt가 시작될 때 필요하다.

| 필요한 것 | 쓰는 Bolt | 메모 |
|---|---|---|
| Bun 런타임 | B1~B3 | 로컬에 설치되어 있어야 한다. `bun:sqlite`와 `bun test`가 Bun에 들어 있다 |
| npm 패키지: Express, React, Vite 등 | B1 | B1 코드 계획에서 설치할 패키지를 정하고, 승인 뒤 `bun install`로 설치한다 |

## Sources

- `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md` — 제약 사항, 범위 제외
- `IDEA.md` — 기술과 실행 환경
