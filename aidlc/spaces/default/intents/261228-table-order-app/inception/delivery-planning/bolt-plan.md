# Bolt 계획 — Table Order

Bolt는 작업 단위(Unit) 하나 이상을 설계, 코드 작성, 테스트까지 한 번에 끝내 실제로 돌아가는 결과를 내는 한 번의 만들기 묶음이다. 이번 계획은 Unit 하나를 Bolt 하나로 하고, 앞 Bolt가 끝나야 다음 Bolt를 시작하는 차례 진행이다(`delivery-planning-questions.md` Q1, "폭포수답게 1번하자").

입력: `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work.md`, `unit-of-work-dependency.md`, `unit-of-work-story-map.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md`(C1~C5), `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/domain-design/components.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/practices-discovery/team-practices.md`.

## 진행 방식

- **순서**: B1(U1) → B2(U2) → B3(U3). Unit 의존 관계(U2, U3은 U1에만 의존)를 지키며, U2와 U3을 동시에 만들지 않는다.
- **Construction 진행**: Unit 하나씩 Functional Design과 Code Generation을 끝낸 뒤 다음 Unit으로 간다(Unit 단위 진행, 차례 실행).
- **확인 명령**: Unit이 끝날 때마다 `bun test`를 실행한다(사람이 승인함). 저장소와 API 테스트를 돌리며, Vite 빌드와 화면은 Build and Test에서 확인한다.
- **얇은 전체 흐름 확인 절차(walking skeleton, 처음부터 끝까지 이어지는 최소 버전을 먼저 만들어 확인하는 절차)**: 팀은 따로 확인 승인을 두지 않는다(`team-practices.md`). B1은 순서상 먼저일 뿐 별도 승인 단계가 아니다.
- **테스트 방식**: 저장소 계층과 API 계층마다 실패하는 `bun test`를 먼저 쓰고 구현한다(TDD).
- **브랜치**: 첫 커밋 전에 `master`를 `main`으로 바꾸고, `main`에 바로 커밋한다.

## B1 — U1 `u1-single-order` 메뉴 보고 한 개 주문하기

- **담는 Unit**: U1
- **얇은 전체 흐름 표시**: 아님(팀 관례상 확인 절차 없음). 다만 화면부터 API, 저장소, 관리자 화면까지 처음 이어지는 Bolt이다.
- **완료 조건**:
  - 서버 틀(Express, `bun:sqlite` 파일 하나와 테이블, 기본 메뉴 3개 넣기, 오류 응답과 500 `INTERNAL_ERROR`)이 동작한다.
  - C1 메뉴 목록, C2 주문 만들기(검증 전체: 테이블 번호, 빈 목록, 없는 메뉴, 수량, 같은 메뉴 합치기, 서버 총액 계산), C3 처리할 주문 목록(정렬, 완료 제외)이 계약대로 동작한다.
  - 화면 틀(`/table/<번호>`, `/admin`, 손님과 관리자 전환 토글), 손님 화면의 메뉴 목록과 바로 주문, 관리자 화면의 목록, 빈 목록 문구, 새로고침이 동작한다.
  - 이 Unit의 저장소와 API 테스트가 `bun test`로 모두 통과한다.
- **확인하려는 것**: 손님이 `/table/3`에서 메뉴 하나를 주문하면 관리자 화면을 새로고침했을 때 테이블 3 주문이 보인다. 화면, API, 저장소가 끝까지 이어진다는 것이 확인된다.
- **보여 줄 결과**: 손님 화면에서 스파게티를 바로 주문하고, 관리자 화면에서 새로고침 버튼을 눌러 "테이블 3, 스파게티 1개, 10,000원, 접수"가 보이는 장면.

## B2 — U2 `u2-cart-order` 장바구니로 여러 개 주문하기

- **담는 Unit**: U2
- **완료 조건**:
  - 장바구니 모듈(수량 골라 담기, 같은 메뉴 합치기와 99 상한, X 버튼, − / + 버튼, 줄 금액과 총액, 테이블 번호별 브라우저 저장)이 테스트로 확인된다.
  - 장바구니 주문이 U1의 C2를 그대로 써서 한 번에 주문된다. 빈 장바구니 알림, 성공 시 비우기, 실패 시 유지와 "다시 시도해 주세요"가 동작한다.
  - 바로 주문이 성공하면 장바구니가 비워진다.
  - `bun test`가 U1 테스트를 포함해 모두 통과한다.
- **확인하려는 것**: U1이 만든 주문 API를 바꾸지 않고 여러 항목 주문을 받을 수 있다는 것. 손님이 여러 메뉴의 수량과 총액을 확인하고 한 번에 주문할 수 있다.
- **보여 줄 결과**: 스파게티 2개와 스테이크 1개를 담아 총액 50,000원을 확인하고 주문한 뒤, 관리자 화면에 항목 2줄짜리 주문 하나가 보이는 장면.

## B3 — U3 `u3-order-status` 주문 상태 바꾸기

- **담는 Unit**: U3
- **완료 조건**:
  - C4 상태 변경이 계약대로 동작한다. 허용되는 두 변경과 거부 다섯 가지(건너뛰기, 되돌리기, 완료 주문 변경, 없는 상태 값, 없는 주문), 같은 상태로 바꾸기 거부를 자동 테스트로 확인한다.
  - 관리자 화면에 다음 단계로 바꾸는 버튼이 있고, 실패나 거부 시 "다시 시도해 주세요"를 보여 준다. 완료된 주문은 다시 불러온 목록에서 빠진다.
  - `bun test`가 U1, U2 테스트를 포함해 모두 통과한다.
- **확인하려는 것**: 운영자가 먼저 들어온 주문부터 `접수` → `준비중` → `완료`로 처리할 수 있다는 것. IDEA.md의 완료 기준 전체가 채워진다.
- **보여 줄 결과**: 관리자 화면에서 주문을 `준비중`, `완료`로 바꾸고 새로고침하면 그 주문이 목록에서 빠지는 장면.

## Sources

- `aidlc/spaces/default/intents/261228-table-order-app/inception/delivery-planning/delivery-planning-questions.md` — Q1(Unit 하나에 Bolt 하나, U1 → U2 → U3 차례 진행), 확인 명령 `bun test` 승인
- `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work-dependency.md` — U2, U3은 U1에만 의존
- `aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md` — C1~C5와 소유 규칙
- `aidlc/spaces/default/intents/261228-table-order-app/inception/practices-discovery/team-practices.md` — 확인 절차 없음, TDD, `main`에 바로 커밋
- `IDEA.md` — 줄기 1 먼저, 검증과 완료 기준
