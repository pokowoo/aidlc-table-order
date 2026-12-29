# 요구사항과 작업 단위 연결 — Table Order

`user-stories` 단계는 이번 계획에서 건너뛰었으므로 `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md`의 기능 요구사항(FR) 세부 항목으로 연결한다. Unit 정의는 `unit-of-work.md`에 있다.

## 연결표

| 요구사항 | Unit ID | Directory | 내용 |
|---|---|---|---|
| FR1.1 | U1 | u1-single-order | 처음 실행할 때 기본 메뉴 3개 넣기 |
| FR1.2 | U1 | u1-single-order | 메뉴 목록 API |
| FR1.3 | U1 | u1-single-order | 손님 화면 메뉴 표시와 불러오기 실패 안내 |
| FR2.1 | U1 | u1-single-order | 1 이상의 정수만 테이블 번호로 받기 |
| FR2.2 | U1 | u1-single-order | 잘못된 테이블 번호 안내 |
| FR2.3 | U1 | u1-single-order | 잘못된 테이블 번호 주문 거부 |
| FR3.1 | U1 | u1-single-order | 메뉴 하나 바로 주문(수량 1) |
| FR3.2 | U1 | u1-single-order | 주문 저장(테이블 번호, 항목, 총액, 상태, 주문 시각) |
| FR3.3 | U1 | u1-single-order | 서버 쪽 총액 계산 |
| FR3.4 | U1 | u1-single-order | 없는 메뉴 주문 거부 |
| FR3.5 | U1 | u1-single-order | 주문 성공 또는 실패 안내 |
| FR3.6 | U2 | u2-cart-order | 바로 주문 성공 뒤 장바구니 비우기 |
| FR4.1 | U2 | u2-cart-order | 수량 골라 담기, 같은 메뉴 합치기, 99 상한 |
| FR4.2 | U1; U2 | u1-single-order; u2-cart-order | 수량 1~99: U1은 주문 API 검증, U2는 장바구니 화면 제한 |
| FR4.3 | U2 | u2-cart-order | 줄 금액과 장바구니 총액 표시 |
| FR4.4 | U1; U2 | u1-single-order; u2-cart-order | U1은 항목 없는 요청 거부(API), U2는 장바구니 한 번에 주문과 빈 장바구니 알림 |
| FR4.5 | U2 | u2-cart-order | 주문 성공 시 장바구니 비우기 |
| FR4.6 | U2 | u2-cart-order | X 버튼과 − / + 버튼 |
| FR4.7 | U2 | u2-cart-order | 주문 실패 시 장바구니 유지와 안내 |
| FR4.8 | U2 | u2-cart-order | 테이블 번호별 브라우저 저장 |
| FR4.9 | U1 | u1-single-order | 한 요청 안의 같은 메뉴 합치기, 주문끼리는 합치지 않기(Contract Design Q4로 U1이 만듦) |
| FR5.1 | U1 | u1-single-order | 처리할 주문 목록과 정렬, 빈 목록 문구 |
| FR5.2 | U1 | u1-single-order | 목록의 주문 정보 표시 |
| FR5.3 | U1 | u1-single-order | 새로고침 버튼과 불러오기 실패 안내 |
| FR6.1 | U3 | u3-order-status | 한 단계씩 앞으로 상태 바꾸기 |
| FR6.2 | U3 | u3-order-status | 다섯 가지 상태 변경 거부와 실패 안내 |
| FR6.3 | U3 | u3-order-status | 완료된 주문이 목록에서 빠짐 |

## 여러 Unit에 걸친 항목

- **FR4.2**: 수량 1~99 규칙은 U1의 주문 접수 API가 서버에서 검증하고(바로 주문은 수량 1), U2의 장바구니 화면이 범위를 벗어나지 않게 막는다. 판단 기준은 서버이다(ADR-005).
- **FR5.1과 FR6.3**: 목록에서 `완료`를 빼는 규칙은 U1이 만들고, U3은 상태를 `완료`로 바꿔 그 규칙이 실제로 쓰이게 한다.
- **손님과 관리자 전환 토글**: 요구사항 ID는 없고 Domain Design Q2의 답(ADR-004)에서 왔다. U1이 화면 틀과 함께 만든다.

## Unit 안의 구현 순서

- **U1**: 저장소 계층(메뉴 넣기와 조회, 주문 저장과 목록 정렬) → API 계층(메뉴 조회, 주문 접수와 검증, 처리할 주문 목록, 오류 응답) → 화면 틀과 토글 → 손님 화면 → 관리자 화면. 계층마다 테스트를 먼저 쓴다.
- **U2**: 장바구니 모듈과 테스트 → 장바구니 화면과 U1 주문 접수 API 연결 → 바로 주문 성공 뒤 장바구니 비우기.
- **U3**: 상태 변경 규칙과 저장소 → 상태 변경 API와 다섯 가지 거부 테스트 → 관리자 화면 버튼.

## 빠짐 확인

- 기능 요구사항 세부 항목 27개(FR1.1~FR6.3)가 모두 하나 이상의 Unit에 연결되어 있다.
- 세 Unit 모두 연결된 행이 있다(U1 17행, U2 10행, U3 3행).
- NFR1(로컬 빌드와 실행)은 Build and Test에서 세 Unit을 함께 확인한다.
