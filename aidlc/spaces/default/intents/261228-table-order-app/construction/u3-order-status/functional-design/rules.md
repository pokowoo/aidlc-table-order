# 업무 규칙 — U3 u3-order-status

U3의 업무 규칙이다. 아래 YAML이 기준이고, 표는 요약이다. 규칙 번호는 U1(BR1~BR9), U2(BR10~BR12)와 겹치지 않게 BR13부터 쓴다. 입력: `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md`(FR6.1~FR6.3), `aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md`(C4, 오류 코드 표와 경계), `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work.md`(U3 책임), `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work-story-map.md`(U3 행 3개).

```yaml
rules:
  - id: BR13.1
    statement: 경로의 주문 번호가 1 이상의 정수 모양이 아니면 거부한다
    category: validation
    applies_to: 상태 변경 요청(C4)
    trigger: PATCH /api/orders/{orderId}/status
    logic: IF orderId가 숫자로만 이루어진 1 이상의 정수가 아니다(abc, 0, 1.5 등) THEN 거부
    violation: 400 INVALID_REQUEST, 아무것도 바꾸지 않음
    source: FR6.2
  - id: BR13.2
    statement: 본문의 status가 없거나 비었거나 문자열이 아니면 거부한다
    category: validation
    applies_to: 상태 변경 요청(C4)
    trigger: PATCH /api/orders/{orderId}/status, BR13.1 통과 뒤
    logic: IF 본문이 JSON 객체가 아님, status가 없음, status가 빈 문자열, status가 문자열이 아님(5, null 등) THEN 거부
    violation: 400 INVALID_REQUEST, 아무것도 바꾸지 않음
    source: FR6.2
  - id: BR13.3
    statement: status가 세 상태 값이 아니면 거부한다
    category: validation
    applies_to: 상태 변경 요청(C4)
    trigger: BR13.2 통과 뒤
    logic: IF status가 RECEIVED, PREPARING, COMPLETED 중 하나가 아니다(CANCELLED 등) THEN 거부
    violation: 400 INVALID_STATUS, 아무것도 바꾸지 않음
    source: FR6.2
  - id: BR13.4
    statement: 저장되지 않은 주문이면 거부한다
    category: validation
    applies_to: Order
    trigger: BR13.3 통과 뒤
    logic: orderId로 주문을 찾는다. IF 없다 THEN 거부
    violation: 404 ORDER_NOT_FOUND, 아무것도 바꾸지 않음
    source: FR6.2
  - id: BR13.5
    statement: 상태는 한 단계씩 앞으로만 바꿀 수 있다
    category: constraint
    applies_to: Order.status
    trigger: BR13.4 통과 뒤
    logic: 허용하는 변경은 RECEIVED에서 PREPARING, PREPARING에서 COMPLETED 두 가지뿐이다. 건너뛰기(RECEIVED에서 COMPLETED), 되돌리기(PREPARING에서 RECEIVED 등), COMPLETED 주문 변경, 같은 상태로 바꾸기는 거부
    violation: 409 INVALID_STATUS_TRANSITION, 저장된 상태 그대로
    source: FR6.1, FR6.2
  - id: BR13.6
    statement: 검증은 정해진 순서로 하고 처음 걸린 규칙 하나만 돌려준다
    category: policy
    applies_to: 상태 변경 요청(C4)
    trigger: PATCH /api/orders/{orderId}/status
    logic: BR13.1 → BR13.2 → BR13.3 → BR13.4 → BR13.5 순서(계약 오류 코드 표 순서). 통과하면 상태를 바꾸고 200 { order }를 돌려준다. 바꿀 때는 지금 상태가 확인한 값일 때만 바꾸어, 동시에 들어온 두 요청이 둘 다 같은 변경으로 성공하지 않게 한다. 그 조건으로 아무것도 바뀌지 않았으면 409 INVALID_STATUS_TRANSITION
    violation: 걸린 규칙의 오류. 예상하지 못한 오류는 500 INTERNAL_ERROR(BR9.1)
    source: FR6.1, FR6.2

  - id: BR14.1
    statement: 관리자 화면의 주문마다 다음 단계로 바꾸는 버튼 하나를 보여 준다
    category: policy
    applies_to: 관리자 화면
    trigger: 목록 표시
    logic: RECEIVED 주문에는 "준비중으로" 버튼, PREPARING 주문에는 "완료로" 버튼. 누르면 C4에 다음 상태를 보낸다. 보내는 동안 모든 상태 변경 버튼과 새로고침 버튼을 잠근다
    violation: 해당 없음
    source: FR6.1
  - id: BR14.2
    statement: 상태 변경이 성공하면 화면의 그 주문을 바꾸고, 완료가 되면 목록에서 뺀다
    category: policy
    applies_to: 관리자 화면
    trigger: C4가 200으로 응답
    logic: 응답의 order로 그 줄을 바꾼다. IF 상태가 COMPLETED THEN 목록에서 뺀다. 목록이 비면 "처리할 주문이 없습니다"(BR6.1). 이 변경은 버튼을 누른 결과이며 자동 갱신이 아니다(BR6.2 유지)
    violation: 해당 없음
    source: FR6.1, FR6.3
  - id: BR14.3
    statement: 상태 변경이 실패하거나 거부되면 "다시 시도해 주세요"를 보여 주고 화면의 상태는 그대로 둔다
    category: policy
    applies_to: 관리자 화면
    trigger: C4가 2xx가 아니거나 서버에 닿지 못함(BR5.3)
    logic: 목록의 주문 상태를 바꾸지 않고 "다시 시도해 주세요"를 보여 준다
    violation: 해당 없음
    source: FR6.2
```

## 요약

| 규칙 | 내용 | 출처 |
|---|---|---|
| BR13.1~BR13.6 | 상태 변경 API(주문 번호 모양, status 형태, 상태 값, 주문 존재, 한 단계 앞으로만, 검증 순서와 동시 요청) | FR6.1, FR6.2 |
| BR14.1~BR14.3 | 관리자 화면(다음 단계 버튼, 성공 시 반영과 완료 제외, 실패 안내) | FR6.1, FR6.2, FR6.3 |
