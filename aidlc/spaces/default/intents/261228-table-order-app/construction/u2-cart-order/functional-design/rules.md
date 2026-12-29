# 업무 규칙 — U2 u2-cart-order

U2의 업무 규칙이다. 아래 YAML이 기준이고, 표는 요약이다. 규칙 번호는 U1(BR1~BR9)과 겹치지 않게 BR10부터 쓴다. 입력: `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md`(FR3.6, FR4.1~FR4.8), `aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md`(C2, C5), `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work.md`(U2 책임), `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work-story-map.md`(U2 행 10개), `aidlc/spaces/default/intents/261228-table-order-app/construction/u1-single-order/functional-design/rules.md`(BR5.2~BR5.4).

```yaml
rules:
  - id: BR10.1
    statement: 담기 전에 고르는 수량은 1~99이고 기본값은 1이다
    category: validation
    applies_to: 메뉴 줄의 수량 고르기
    trigger: 손님 화면의 메뉴 줄
    logic: 수량 고르기는 1부터 99까지만 고를 수 있다. 처음 값과 담은 뒤의 값은 1이다
    violation: 범위 밖 값은 고를 수 없다(화면이 막음)
    source: FR4.1, FR4.2
  - id: BR10.2
    statement: 같은 메뉴를 다시 담으면 새 줄을 만들지 않고 수량을 더하며, 합이 99를 넘으면 99로 맞춘다
    category: calculation
    applies_to: Cart, CartLine
    trigger: 담기 버튼
    logic: IF 같은 menuId 줄이 있다 THEN 그 줄의 quantity = min(99, quantity + 고른 수량) ELSE 줄 끝에 새 CartLine(menuId, name, price, 고른 수량)을 더한다
    violation: 해당 없음. 99로 맞출 때 안내를 보여 주지 않는다
    source: FR4.1, FR4.2
  - id: BR10.3
    statement: 줄의 − 버튼은 수량을 하나 줄이고, + 버튼은 하나 늘리며, 1~99를 벗어나지 않는다
    category: calculation
    applies_to: CartLine.quantity
    trigger: 장바구니 줄의 − 또는 + 버튼
    logic: − 는 quantity = max(1, quantity - 1), + 는 quantity = min(99, quantity + 1)
    violation: 해당 없음. 1에서 −, 99에서 +는 아무것도 바꾸지 않는다
    source: FR4.6, FR4.2
  - id: BR10.4
    statement: 줄의 X 버튼은 그 줄을 장바구니에서 뺀다
    category: policy
    applies_to: Cart
    trigger: 장바구니 줄의 X 버튼
    logic: 그 menuId의 줄을 지운다. 다른 줄의 순서는 그대로
    violation: 해당 없음
    source: FR4.6
  - id: BR10.5
    statement: 줄 금액은 가격 곱하기 수량이고, 총액은 줄 금액의 합이다
    category: calculation
    applies_to: Cart
    trigger: 장바구니가 바뀔 때마다
    logic: lineAmount = price x quantity, cartTotal = 합(lineAmount). 빈 장바구니는 0. 화면 표시용이며 주문 총액은 서버가 계산한다(BR3.1)
    violation: 해당 없음
    source: FR4.3
  - id: BR10.6
    statement: 장바구니는 테이블 번호별로 브라우저에 저장하고, 읽지 못하면 빈 장바구니로 시작한다
    category: policy
    applies_to: Cart
    trigger: 손님 화면 열기, 장바구니 변경
    logic: 키 tableOrder.cart.<tableNumber>에 { lines }를 저장한다. 바뀔 때마다 저장한다. 열 때 그 키를 읽는다. IF 값이 없거나 JSON이 아니거나 C5 모양이 아니다(줄이 객체가 아님, menuId 정수 아님, quantity가 1~99 정수 아님 등) THEN 빈 장바구니
    violation: 해당 없음
    source: FR4.8

  - id: BR11.1
    statement: 빈 장바구니로 주문하면 알림만 보여 주고 요청을 보내지 않는다
    category: validation
    applies_to: 장바구니 주문
    trigger: 장바구니의 주문 버튼
    logic: IF 줄이 0개 THEN "메뉴를 먼저 주문한 뒤 결제해 주세요" 알림을 띄우고 C2를 부르지 않는다
    violation: 해당 없음(화면 알림)
    source: FR4.4
  - id: BR11.2
    statement: 장바구니 주문은 모든 줄을 한 번에 하나의 주문으로 보낸다
    category: policy
    applies_to: 장바구니 주문
    trigger: 줄이 있는 장바구니의 주문 버튼
    logic: items = 줄마다 { menuId, quantity }, 장바구니 순서대로. C2를 한 번 부른다. 보내는 동안 장바구니 주문 버튼과 바로 주문 버튼을 다시 누를 수 없다
    violation: 해당 없음
    source: FR4.4
  - id: BR11.3
    statement: 장바구니 주문이 성공하면 장바구니를 비우고 성공 안내를 보여 준다
    category: policy
    applies_to: Cart
    trigger: C2가 201로 응답
    logic: 그 테이블의 장바구니를 빈 목록으로 저장하고 "주문이 완료되었습니다"(BR5.4)를 보여 준다
    violation: 해당 없음
    source: FR4.5
  - id: BR11.4
    statement: 장바구니 주문이 실패하면 장바구니를 그대로 두고 "다시 시도해 주세요"를 보여 준다
    category: policy
    applies_to: Cart
    trigger: C2가 2xx가 아닌 응답이거나 서버에 닿지 못함(BR5.3)
    logic: 줄과 수량을 바꾸지 않고 "다시 시도해 주세요"를 보여 준다
    violation: 해당 없음
    source: FR4.7

  - id: BR12.1
    statement: 바로 주문이 성공하면 그 테이블의 장바구니를 비운다
    category: policy
    applies_to: Cart
    trigger: U1 바로 주문(BR5.2)의 C2가 201로 응답
    logic: 바로 주문으로 보낸 메뉴 하나만 주문되고, 그 뒤 장바구니를 빈 목록으로 저장한다. 실패하면 장바구니는 그대로
    violation: 해당 없음
    source: FR3.6
```

## 요약

| 규칙 | 내용 | 출처 |
|---|---|---|
| BR10.1~BR10.6 | 장바구니 모듈(수량 고르기, 같은 메뉴 합치기와 99 상한, − / +, X, 금액 계산, 테이블별 저장) | FR4.1, FR4.2, FR4.3, FR4.6, FR4.8 |
| BR11.1~BR11.4 | 장바구니 주문(빈 장바구니 알림, 한 번에 주문, 성공 시 비우기, 실패 시 유지) | FR4.4, FR4.5, FR4.7 |
| BR12.1 | 바로 주문 성공 뒤 장바구니 비우기 | FR3.6 |
