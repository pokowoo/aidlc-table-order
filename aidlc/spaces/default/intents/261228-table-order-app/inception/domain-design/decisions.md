# 아키텍처 결정 기록 — Domain Design

입력: `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/practices-discovery/team-practices.md`, `domain-design-questions.md`(Q1~Q3).

## ADR-001: 메뉴와 주문을 서로 다른 구성 요소로 나눈다

- **Context** — 서버가 다루는 데이터는 메뉴와 주문이다. 메뉴는 처음 실행할 때 한 번 넣고 바뀌지 않는다(FR1.1). 주문은 계속 생기고 검증, 총액, 정렬, 상태 규칙이 많다(FR3~FR6). 팀은 계층마다 테스트를 먼저 쓰는 TDD로 일한다(`team-practices.md`).
- **Decision** — MenuCatalog(Menu 소유)와 OrderManagement(Order, OrderItem 소유)로 나눈다. OrderManagement는 총액 계산과 없는 메뉴 거부를 위해 MenuCatalog에 동기 호출로 메뉴를 묻는다(Q1 A).
- **Consequences** — 좋은 점: 바뀌는 이유가 다른 규칙이 섞이지 않고, 주문 규칙을 메뉴 저장소 없이 가짜 메뉴로 테스트할 수 있다. 나쁜 점: 파일과 경계가 하나 늘어난다. 보안: 인증이 없으므로(ADR-004) 두 구성 요소 모두 입력 검증만으로 잘못된 데이터를 막는다.
- **Alternatives Rejected** — 하나의 TableOrderService: 파일 수는 줄지만 메뉴 규칙과 주문 규칙이 한곳에 섞여 테스트 경계가 흐려진다(Q1 B).

## ADR-002: 화면은 손님 화면과 관리자 화면 두 구성 요소로 두고, 장바구니는 손님 화면 안의 모듈로 둔다

- **Context** — React 앱 하나에 손님 화면과 관리자 화면 두 경로가 있다(IDEA.md). 장바구니 규칙(같은 메뉴 합치기, 수량 1~99, X 버튼, − / + 버튼, 99 상한, 브라우저 저장)은 손님 화면에서만 쓰인다(FR4).
- **Decision** — GuestOrderingUI와 AdminOrdersUI 두 구성 요소로 나눈다. 장바구니(Cart)는 GuestOrderingUI가 소유하고, 화면 코드와 분리된 순수 모듈로 두어 `bun test`로 따로 테스트한다. 장바구니는 테이블 번호별로 브라우저 localStorage에 저장한다(Q2 A).
- **Consequences** — 좋은 점: 장바구니 규칙을 화면 테스트 도구 없이 확인할 수 있다(팀은 React 화면 자동 테스트 도구를 들이지 않는다). 나쁜 점: 장바구니는 브라우저마다 따로라 다른 기기에서는 보이지 않는다(요구사항이 이를 요구하지 않는다). 보안: 장바구니 값은 손님이 바꿀 수 있으므로 서버가 다시 검증하고 총액을 다시 계산한다(ADR-005).
- **Alternatives Rejected** — 장바구니를 별도 구성 요소 Cart로 둠: 손님 화면 안에서만 쓰이는데 경계가 하나 늘어난다(Q2 B).

## ADR-003: 주문 항목에 주문 당시의 메뉴 이름과 가격을 함께 저장한다

- **Context** — 관리자 목록은 메뉴 이름, 수량, 총액을 보여 준다(FR5.2). 총액은 서버가 메뉴 가격으로 계산한다(FR3.3).
- **Decision** — OrderItem에 menuId와 함께 menuName, unitPrice를 저장한다(Q3 A).
- **Consequences** — 좋은 점: 총액의 근거가 주문에 남고, 목록을 그릴 때 MenuCatalog를 다시 부르지 않는다. 나중에 메뉴 가격이 바뀌어도 지난 주문의 총액이 맞게 남는다. 나쁜 점: 메뉴 이름과 가격이 두 곳에 저장된다. 이 앱은 메뉴를 바꾸는 기능이 없어 어긋날 일이 없다.
- **Alternatives Rejected** — 메뉴 ID와 수량만 저장: 저장 값은 적지만 목록마다 메뉴를 찾아야 하고, 가격이 바뀌면 지난 주문을 다시 계산할 수 없다(Q3 B).

## ADR-004: 인증 대신 토글 버튼 하나로 손님 화면과 관리자 화면을 오간다

- **Context** — IDEA.md는 로그인과 인증을 만들지 않는다고 정했다. 사람은 Q2 답에서 "지금은 기능 구현이 우선이므로 권한인증이나 사용자인증같은건 그냥 버튼 토글하나로 손님과 관리자 구분, 인증은 여기선 구현 x"라고 했다. 이 토글 버튼은 요구사항 문서에 없던 화면 요소이며, 출처는 이 단계의 Q2 답이다.
- **Decision** — AppShell에 손님 화면과 관리자 화면을 오가는 토글 버튼 하나를 둔다. 관리자에서 손님으로 바꾸면 마지막으로 연 테이블 번호의 손님 화면으로, 처음이면 테이블 1로 간다. 로그인, 권한 확인, 사용자 인증은 구현하지 않는다.
- **Consequences** — 좋은 점: 기능 구현에 집중하고, 인증을 넣을 자리가 AppShell 한곳으로 모인다. 나쁜 점: 누구나 관리자 화면을 열고 상태를 바꿀 수 있다. 보안: 로컬에서만 실행하는 앱(제약)이라 받아들이며, 외부에 열어 둘 때는 인증을 먼저 넣어야 한다. 마지막 테이블 번호 기억과 테이블 1 기본값은 이 단계의 가정이며 Functional Design에서 바꿀 수 있다.
- **Alternatives Rejected** — 간단한 관리자 비밀번호: 사람이 인증을 구현하지 말라고 했다. 토글 없이 주소만으로 이동: 화면 전환 버튼을 원한 사람의 답과 맞지 않는다.

## ADR-005: 주문 규칙은 모두 OrderManagement가 서버에서 판단한다

- **Context** — 손님 화면도 수량 범위와 빈 장바구니를 막지만(FR4.2, FR4.4), API는 같은 규칙을 직접 받는 요청에도 지켜야 한다(FR2.3, FR3.3, FR3.4, FR4.2, FR4.9, FR6.2).
- **Decision** — 테이블 번호, 항목 존재, 메뉴 존재, 수량 범위, 같은 메뉴 줄 합치기, 총액 계산, 상태 변경 규칙을 OrderManagement가 판단한다. 화면의 검사는 손님 편의를 위한 것이며 판단 기준이 아니다.
- **Consequences** — 좋은 점: 규칙이 한곳에 있어 저장소와 API 테스트로 모두 확인할 수 있다. 나쁜 점: 일부 검사가 화면과 서버 양쪽에 있다. 보안: 손님이 보낸 가격과 총액을 믿지 않아 금액 조작을 막는다.
- **Alternatives Rejected** — 화면에서만 검사: 직접 보낸 요청이 규칙을 건너뛸 수 있어 FR6.2 같은 통과 기준을 지킬 수 없다.
