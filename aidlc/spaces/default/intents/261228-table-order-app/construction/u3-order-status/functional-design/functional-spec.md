# 기능 명세 — U3 u3-order-status

U3(줄기 3, 주문 상태 바꾸기)의 동작 순서를 정한다. 데이터 모양은 `entities.md`, 판단 규칙은 `rules.md`가 기준이다. 입력: `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work.md`(U3 책임), `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work-story-map.md`(U3 행 3개), `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/domain-design/components.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md`(C4). 이 Unit에 대응하는 사용자 스토리 문서는 없다(user-stories 단계 건너뜀).

## 이 Unit이 만드는 것

- 서버: 저장소에 주문 한 건 찾기와 조건부 상태 바꾸기, 상태 변경 규칙, C4 `PATCH /api/orders/{orderId}/status` 라우트. 라우트는 U1의 없는 `/api` 경로 404 처리보다 앞에 붙인다.
- 화면: 관리자 화면 주문 줄의 다음 단계 버튼, 성공과 실패 처리, 화면 API 호출 함수 `updateOrderStatus`.
- 만들지 않는 것: 새 데이터, 손님 화면 변경.

## 흐름 1. 상태 바꾸기 API (C4)

1. `PATCH /api/orders/3/status`와 본문 `{ "status": "PREPARING" }`를 받는다.
2. 주문 번호 모양을 확인한다(BR13.1). 틀리면 400 `INVALID_REQUEST`.
3. 본문의 status 형태를 확인한다(BR13.2). JSON이 아닌 본문도 U1의 처리대로 400 `INVALID_REQUEST`.
4. status 값을 확인한다(BR13.3). 틀리면 400 `INVALID_STATUS`.
5. 주문을 찾는다(BR13.4). 없으면 404 `ORDER_NOT_FOUND`.
6. 지금 상태에서 요청 상태로 갈 수 있는지 확인한다(BR13.5). 안 되면 409 `INVALID_STATUS_TRANSITION`.
7. 지금 상태가 6에서 본 값일 때만 상태를 바꾼다(BR13.6). 바뀐 행이 없으면 409 `INVALID_STATUS_TRANSITION`.
8. 바뀐 주문을 항목과 함께 200 `{ order }`로 돌려준다. orderedAt은 U1처럼 ISO 문자열.
9. 거부한 경우 저장된 상태는 그대로다.

## 흐름 2. 관리자 화면에서 상태 바꾸기

1. 운영자가 `/admin`에서 목록을 본다(U1 흐름 6).
2. 접수 주문에는 "준비중으로", 준비중 주문에는 "완료로" 버튼이 있다(BR14.1).
3. 버튼을 누르면 C4에 다음 상태를 보낸다. 보내는 동안 모든 상태 버튼과 새로고침 버튼을 잠근다.
4. 성공하면 그 줄을 응답의 주문으로 바꾼다. 완료가 되었으면 목록에서 뺀다. 목록이 비면 "처리할 주문이 없습니다"(BR14.2).
5. 실패하거나 거부되면 "다시 시도해 주세요"를 보여 주고 줄의 상태는 그대로 둔다(BR14.3).
6. 잠금을 푼다. 다음 버튼 누르기나 새로고침 때 안내 문구는 지운다.

## 주문 상태

```mermaid
stateDiagram-v2
  [*] --> RECEIVED: 주문 만들기 (U1)
  RECEIVED --> PREPARING: 준비중으로 (U3)
  PREPARING --> COMPLETED: 완료로 (U3)
  COMPLETED --> [*]: 목록에서 빠짐
```

<!-- Text fallback: 주문은 RECEIVED로 만들어지고, U3의 버튼으로 RECEIVED에서 PREPARING, PREPARING에서 COMPLETED로만 바뀐다. 그 밖의 변경(건너뛰기, 되돌리기, 완료 주문 변경, 같은 상태)은 409로 거부된다. COMPLETED 주문은 관리자 목록에서 빠진다. -->

## 엔터티 관계 (entities.md에서 옮김)

```mermaid
erDiagram
  ORDER ||--|{ ORDER_ITEM : has
  ORDER { integer orderId integer tableNumber integer totalAmount string status string orderedAt }
  ORDER_ITEM { integer orderItemId integer orderId integer menuId string menuName integer unitPrice integer quantity }
```

<!-- Text fallback: 주문 하나는 주문 항목 하나 이상을 가진다. U3는 주문의 status만 바꾼다. -->

## 규칙 요약 (rules.md에서 옮김)

- 상태 변경 API: BR13.1 주문 번호 모양, BR13.2 status 형태, BR13.3 상태 값, BR13.4 주문 존재, BR13.5 한 단계 앞으로만, BR13.6 검증 순서와 조건부 변경.
- 관리자 화면: BR14.1 다음 단계 버튼, BR14.2 성공 시 반영과 완료 제외, BR14.3 실패 안내.

## 테스트 범위 (TDD, bun test)

- 저장소 계층: 주문 한 건 찾기(있음, 없음), 조건부 상태 바꾸기(지금 상태가 맞으면 바뀌고 항목과 함께 돌려줌, 다르면 바뀌지 않음), COMPLETED가 되면 처리할 주문 목록에서 빠짐(FR6.3).
- API 계층: RECEIVED에서 PREPARING, 다시 COMPLETED로 200(FR6.1). 다섯 가지 거부(건너뛰기 409, 되돌리기 409, 완료 주문 변경 409, 없는 상태 값 CANCELLED 400 INVALID_STATUS, 없는 주문 404)와 같은 상태로 바꾸기 409, 각 거부 뒤 저장된 상태가 그대로인지 확인(FR6.2). status 없음, 빈 문자열, 숫자, null, 경로 abc와 0은 400 INVALID_REQUEST. 저장소 예외는 500 INTERNAL_ERROR.
- 화면(버튼, 반영, 안내)은 자동 테스트 없이 Vite 빌드와 로컬 실행으로 확인한다.
