# 작업 단위(Unit) — Table Order

작업은 IDEA.md의 기능 줄기 세 개로 나누고, 줄기마다 API와 화면을 함께 담는다. 구성 요소는 `aidlc/spaces/default/intents/261228-table-order-app/inception/domain-design/components.md`(MenuCatalog, OrderManagement, GuestOrderingUI, AdminOrdersUI, AppShell)와 `decisions.md`(ADR-001~005)를, 요구사항은 `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md`(FR1~FR6, NFR1)를 따른다. 나눔 계획과 실행 형태는 `units-generation-questions.md`의 Q1(A)과 나눔 계획 승인(A)으로 정했다.

## Unit 목록

| Unit ID | Directory | 이름 | 기능 줄기 | 복잡도 | 종류(kind) |
|---|---|---|---|---|---|
| U1 | u1-single-order | 메뉴 보고 한 개 주문하기 | 줄기 1 | M | 정하지 않음 |
| U2 | u2-cart-order | 장바구니로 여러 개 주문하기 | 줄기 2 | M | 정하지 않음 |
| U3 | u3-order-status | 주문 상태 바꾸기 | 줄기 3 | S | 정하지 않음 |

세 Unit 모두 API와 화면을 함께 담는 줄기라 `service`, `ui` 같은 하나의 종류로 정하지 않았다. 그래서 Construction에서 업무 규칙, 데이터, 화면 구성 요소 설계를 모두 받는다.

## 배포와 실행 형태

- 한 저장소에 `server/`(Bun, Express, `bun:sqlite`)와 `web/`(React, Vite)를 둔다.
- 개발과 확인 때는 Bun으로 API 서버를, Vite로 화면 개발 서버를 따로 띄우고, Vite가 `/api` 요청을 API 서버로 넘긴다.
- 세 Unit은 같은 서버 프로세스와 같은 화면 앱에 들어간다(공유 배포). 따로 배포하는 Unit은 없다. 배포는 하지 않고 로컬에서만 실행한다(`team-practices.md`).

## U1 `u1-single-order` — 메뉴 보고 한 개 주문하기

- **설명**: 화면에서 API, 저장소, 관리자 화면까지 끝까지 동작하는 가장 얇은 버전(IDEA.md 줄기 1). 서버와 화면의 틀도 이 Unit이 만든다.
- **담는 구성 요소**: MenuCatalog 전체, OrderManagement의 주문 접수와 처리할 주문 목록, GuestOrderingUI의 메뉴 목록과 바로 주문, AdminOrdersUI의 주문 목록과 새로고침, AppShell 전체.
- **책임**:
  - 서버 시작 처리: Express 앱과 라우트 연결, `bun:sqlite` 파일 하나를 열고 메뉴, 주문, 주문 항목 테이블 만들기, 서버가 뜰 때 기본 메뉴 넣기 호출, 검증 실패를 API 오류 응답으로 바꾸기. MenuCatalog와 OrderManagement는 같은 DB 파일을 쓰되 서로의 테이블을 직접 읽거나 쓰지 않고, OrderManagement는 MenuCatalog의 함수로만 메뉴를 확인한다.
  - 기본 메뉴 넣기와 메뉴 조회 API(FR1.1, FR1.2).
  - 주문 접수 API: 처음부터 항목 목록 형식을 받고 검증 전체를 만든다. 테이블 번호, 빈 목록 거부, 메뉴 존재, 수량 범위, 한 요청 안의 같은 메뉴 줄 합치기와 합친 수량 99 초과 거부, 서버 쪽 총액 계산, 주문 당시 메뉴 이름과 가격 저장, 상태 `접수`, 밀리초 단위 주문 시각(FR2.1, FR2.3, FR3.2, FR3.3, FR3.4, FR4.2와 FR4.4의 API 검증, FR4.9). Contract Design Q4로 U2에서 옮겨 왔다.
  - 처리할 주문 목록 API: `완료` 제외, 주문 시각, 테이블 번호, 주문 번호 순 정렬(FR5.1).
  - 화면 틀: `/table/<번호>`와 `/admin` 경로, 손님 화면과 관리자 화면을 오가는 토글 버튼, 인증 없음(ADR-004).
  - 손님 화면: 메뉴 목록 표시, 불러오기 실패 시 "다시 시도해 주세요", 잘못된 테이블 번호 안내, 메뉴 하나 바로 주문(수량 1)과 성공 또는 실패 안내(FR1.3, FR2.2, FR3.1, FR3.5).
  - 관리자 화면: 처리할 주문 목록(테이블 번호, 항목과 수량, 총액, 상태, 주문 시각), 빈 목록 문구, 새로고침 버튼, 불러오기 실패 안내(FR5.1, FR5.2, FR5.3).
- **구현 메모**: 팀 관행대로 저장소 계층과 API 계층마다 실패하는 `bun test`를 먼저 쓰고 구현한다. 화면은 Vite 빌드와 로컬 실행으로 확인한다.

## U2 `u2-cart-order` — 장바구니로 여러 개 주문하기

- **설명**: 손님이 여러 메뉴를 수량과 함께 담고 총액을 확인한 뒤 한 번에 주문한다(IDEA.md 줄기 2).
- **담는 구성 요소**: GuestOrderingUI의 장바구니 모듈과 장바구니 화면. 서버 쪽은 U1이 만든 주문 접수 API를 그대로 쓴다.
- **책임**:
  - 장바구니 모듈: 담을 때 수량 1~99 고르기(기본 1), 같은 메뉴 합치기와 99 상한(안내 없음), 줄마다 X 버튼과 − / + 버튼, 줄 금액과 총액 계산, 테이블 번호별 브라우저 저장(FR4.1, FR4.2, FR4.3, FR4.6, FR4.8).
  - 장바구니 주문: 빈 장바구니면 "메뉴를 먼저 주문한 뒤 결제해 주세요" 알림, 성공 시 비우기, 실패 시 유지와 "다시 시도해 주세요"(FR4.4, FR4.5, FR4.7).
  - 바로 주문이 성공하면 장바구니 비우기(FR3.6).
  - 주문 접수 API는 U1이 만든 것을 그대로 쓴다. 빈 목록 거부와 같은 메뉴 줄 합치기는 U1이 만든다(Contract Design Q4).
- **구현 메모**: 장바구니 모듈은 화면 코드와 분리된 순수 TypeScript 모듈로 두어 `bun test`로 따로 테스트한다(ADR-002).

## U3 `u3-order-status` — 주문 상태 바꾸기

- **설명**: 운영자가 주문 상태를 `접수` → `준비중` → `완료`로 바꾼다(IDEA.md 줄기 3).
- **담는 구성 요소**: OrderManagement의 상태 변경 규칙과 API, AdminOrdersUI의 상태 변경 버튼.
- **책임**:
  - 상태 변경 API: 한 단계씩 앞으로만 허용, 건너뛰기, 되돌리기, `완료` 주문 변경, 없는 상태 값, 없는 주문 거부(FR6.1, FR6.2). 다섯 가지 거부를 모두 자동 테스트로 확인한다.
  - 관리자 화면: 주문마다 다음 단계로 바꾸는 버튼, 실패나 거부 시 "다시 시도해 주세요", `완료`가 된 주문은 다시 불러온 목록에서 빠짐(FR6.1, FR6.2, FR6.3).

## Sources

- `IDEA.md` — 기능 줄기 세 개, 줄기마다 API와 화면, 줄기 2와 3은 줄기 1에만 의존
- `aidlc/spaces/default/intents/261228-table-order-app/inception/domain-design/components.md` — 구성 요소 5개와 데이터 소유
- `aidlc/spaces/default/intents/261228-table-order-app/inception/domain-design/decisions.md` — ADR-001~005
- `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md` — FR1~FR6, NFR1
- `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/units-generation-questions.md` — Q1(A, 두 폴더와 따로 띄우는 개발 서버), 나눔 계획 승인(A)
