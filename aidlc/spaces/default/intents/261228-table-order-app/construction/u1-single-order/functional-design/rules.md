# 업무 규칙 — U1 u1-single-order

U1의 업무 규칙이다. 아래 YAML이 기준이고, 표는 요약이다. 입력: `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md`(오류 코드와 경계), `aidlc/spaces/default/intents/261228-table-order-app/inception/domain-design/components.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work-story-map.md`.

```yaml
rules:
  - id: BR1.1
    statement: 서버가 뜰 때 메뉴 저장소가 비어 있으면 기본 메뉴 3개를 넣는다
    category: policy
    applies_to: Menu
    trigger: 서버 시작
    logic: IF 메뉴가 0개 THEN 스파게티 10000, 리조또 20000, 스테이크 30000을 이 순서로 넣는다. ELSE 아무것도 넣지 않는다
    violation: 해당 없음
    source: FR1.1
  - id: BR1.2
    statement: 메뉴 목록은 menuId 오름차순으로 이름과 가격을 돌려준다
    category: policy
    applies_to: Menu
    trigger: 메뉴 목록 요청(C1)
    logic: 모든 메뉴를 menuId 오름차순으로 돌려준다
    violation: 저장소 오류면 500 INTERNAL_ERROR(BR9.1)
    source: FR1.2

  - id: BR2.1
    statement: 요청 본문의 형태가 틀리면 주문을 거부한다
    category: validation
    applies_to: 주문 만들기 요청
    trigger: 주문 만들기 요청(C2)
    logic: IF 본문이 JSON 객체가 아님, tableNumber가 없거나 숫자 타입이 아님, items가 배열이 아님, 항목이 객체가 아니거나 menuId나 quantity가 없거나 숫자 타입이 아님 THEN 거부
    violation: 400 INVALID_REQUEST, 아무것도 저장하지 않음
    source: FR2.3, FR3.4
  - id: BR2.2
    statement: 테이블 번호는 1 이상의 정수여야 한다
    category: validation
    applies_to: Order.tableNumber
    trigger: 주문 만들기 요청(C2)
    logic: IF tableNumber가 숫자이지만 정수가 아니거나 1보다 작다 THEN 거부
    violation: 400 INVALID_TABLE_NUMBER, 아무것도 저장하지 않음
    source: FR2.1, FR2.3
  - id: BR2.3
    statement: 항목이 하나도 없는 주문은 거부한다
    category: validation
    applies_to: Order
    trigger: 주문 만들기 요청(C2)
    logic: IF items가 빈 배열 THEN 거부
    violation: 400 EMPTY_ORDER, 아무것도 저장하지 않음
    source: FR4.4
  - id: BR2.4
    statement: 항목 수량은 1~99의 정수여야 한다
    category: validation
    applies_to: OrderItem.quantity
    trigger: 주문 만들기 요청(C2)
    logic: IF quantity가 숫자이지만 정수가 아니거나 1보다 작거나 99보다 크다 THEN 거부
    violation: 400 INVALID_QUANTITY, 아무것도 저장하지 않음
    source: FR4.2
  - id: BR2.5
    statement: 저장되지 않은 메뉴가 있으면 거부한다
    category: validation
    applies_to: OrderItem.menuId
    trigger: 주문 만들기 요청(C2)
    logic: 각 menuId를 MenuCatalog 함수로 찾는다. IF 하나라도 없다 THEN 거부
    violation: 400 MENU_NOT_FOUND, 아무것도 저장하지 않음
    source: FR3.4
  - id: BR2.6
    statement: 한 요청 안의 같은 메뉴 줄은 한 줄로 합치고, 합친 수량이 99를 넘으면 거부한다
    category: calculation
    applies_to: OrderItem
    trigger: 주문 만들기 요청(C2), BR2.4 통과 뒤
    logic: 같은 menuId 줄의 quantity를 더해 한 줄로 만든다. 줄 순서는 그 menuId가 처음 나온 순서. IF 합이 99보다 크다 THEN 거부
    violation: 400 INVALID_QUANTITY, 아무것도 저장하지 않음
    source: FR4.9
  - id: BR2.7
    statement: 검증은 정해진 순서로 하고, 처음 걸린 규칙 하나만 돌려준다
    category: policy
    applies_to: 주문 만들기 요청
    trigger: 주문 만들기 요청(C2)
    logic: BR2.1 → BR2.2 → BR2.3 → BR2.4 → BR2.5 → BR2.6 순서로 확인한다. 하나라도 걸리면 그 오류만 돌려주고 저장하지 않는다
    violation: 걸린 규칙의 오류
    source: FR2.3, FR3.4

  - id: BR3.1
    statement: 총액은 저장된 메뉴 가격 곱하기 수량의 합이다
    category: calculation
    applies_to: Order.totalAmount
    trigger: 검증을 모두 통과한 주문 만들기
    logic: totalAmount = 합(unitPrice x quantity). unitPrice는 MenuCatalog의 price. 요청에 가격이나 총액이 있어도 쓰지 않는다
    violation: 해당 없음
    source: FR3.3
  - id: BR3.2
    statement: 주문 항목에는 주문 당시의 메뉴 이름과 가격을 남긴다
    category: policy
    applies_to: OrderItem
    trigger: 주문 저장
    logic: menuName = Menu.name, unitPrice = Menu.price (요청 값이 아니라 MenuCatalog 값)
    violation: 해당 없음
    source: FR3.2
  - id: BR3.3
    statement: 새 주문의 상태는 RECEIVED이고 주문 시각은 서버가 받은 시각이다
    category: policy
    applies_to: Order
    trigger: 주문 저장
    logic: status = RECEIVED, orderedAt = 서버 현재 시각(밀리초). 주문과 항목은 한 번에 함께 저장하고, 하나라도 실패하면 아무것도 남기지 않는다
    violation: 저장 실패면 500 INTERNAL_ERROR(BR9.1)
    source: FR3.2
  - id: BR3.4
    statement: 서로 다른 주문 요청은 합치지 않는다
    category: policy
    applies_to: Order
    trigger: 주문 저장
    logic: 같은 테이블이 곧바로 다시 주문해도 언제나 새 Order를 만든다
    violation: 해당 없음
    source: FR4.9

  - id: BR4.1
    statement: 처리할 주문 목록은 완료가 아닌 주문만, 주문 시각, 테이블 번호, 주문 번호 순으로 돌려준다
    category: policy
    applies_to: Order
    trigger: 처리할 주문 목록 요청(C3)
    logic: status가 COMPLETED가 아닌 주문을 orderedAt 오름차순, 같으면 tableNumber 오름차순, 그래도 같으면 orderId 오름차순으로 돌려준다. 각 주문은 항목을 포함한다
    violation: 저장소 오류면 500 INTERNAL_ERROR(BR9.1)
    source: FR5.1, FR5.2

  - id: BR5.1
    statement: 손님 화면 주소의 테이블 번호가 1 이상의 정수가 아니면 안내만 보여 준다
    category: validation
    applies_to: 손님 화면
    trigger: /table/번호 열기
    logic: IF 번호가 숫자로만 이루어진 1 이상의 정수가 아니다 THEN "잘못된 테이블 번호" 안내를 보여 주고 메뉴와 주문 버튼을 보여 주지 않는다
    violation: 해당 없음(화면 안내)
    source: FR2.2
  - id: BR5.2
    statement: 바로 주문은 누른 메뉴 하나, 수량 1로 보낸다
    category: policy
    applies_to: 손님 화면
    trigger: 메뉴 줄의 주문 버튼
    logic: items = [{ menuId, quantity: 1 }]로 C2를 부른다. 보내는 동안 같은 버튼을 다시 누를 수 없다
    violation: 해당 없음
    source: FR3.1
  - id: BR5.3
    statement: 화면은 2xx가 아닌 응답과 서버에 닿지 못한 경우를 모두 실패로 다루고 "다시 시도해 주세요"를 보여 준다
    category: policy
    applies_to: 손님 화면, 관리자 화면
    trigger: 모든 API 호출
    logic: IF 응답이 2xx가 아니거나 본문이 없거나 JSON이 아니거나 네트워크 오류 THEN 실패. 메뉴 불러오기 실패와 주문 실패는 손님 화면에, 목록 불러오기 실패는 관리자 화면에 "다시 시도해 주세요"를 보여 준다
    violation: 해당 없음(화면 안내)
    source: FR1.3, FR3.5, FR5.3
  - id: BR5.4
    statement: 주문이 성공하면 "주문이 완료되었습니다"를 보여 준다
    category: policy
    applies_to: 손님 화면
    trigger: C2가 201로 응답
    logic: 성공 안내 "주문이 완료되었습니다"를 화면 안 알림 줄에 보여 준다. 다음 주문이나 다시 시도로 바뀐다
    violation: 해당 없음
    source: FR3.5

  - id: BR6.1
    statement: 관리자 화면은 처리할 주문이 없으면 "처리할 주문이 없습니다"를 보여 준다
    category: policy
    applies_to: 관리자 화면
    trigger: 목록을 불러옴
    logic: IF 목록이 빈 배열 THEN 목록 자리에 "처리할 주문이 없습니다" 한 줄을 보여 준다. ELSE 각 주문의 테이블 번호, 항목과 수량, 총액, 상태(한글), 주문 시각(현지 시각)을 받은 순서대로 보여 준다
    violation: 해당 없음
    source: FR5.1, FR5.2
  - id: BR6.2
    statement: 관리자 목록은 화면을 열 때와 새로고침 버튼을 누를 때만 불러온다
    category: policy
    applies_to: 관리자 화면
    trigger: /admin 열기, 새로고침 버튼
    logic: 자동 갱신이나 주기적 불러오기는 하지 않는다
    violation: 해당 없음
    source: FR5.3

  - id: BR7.1
    statement: 토글 버튼 하나로 손님 화면과 관리자 화면을 오간다
    category: policy
    applies_to: AppShell
    trigger: 토글 버튼
    logic: 손님 화면에서 누르면 /admin으로. 관리자 화면에서 누르면 마지막으로 연 손님 화면 /table/번호로, 기록이 없으면 /table/1로. 마지막 테이블 번호는 올바른 손님 화면을 열 때마다 브라우저 localStorage 키 tableOrder.lastTable에 남긴다. 인증은 하지 않는다
    violation: 해당 없음
    source: Domain Design Q2 (ADR-004)

  - id: BR9.1
    statement: 서버에서 예상하지 못한 오류가 나면 500 INTERNAL_ERROR를 돌려준다
    category: policy
    applies_to: 모든 API
    trigger: 처리 중 예외
    logic: 규칙 오류가 아닌 실패는 500과 { error: { code: INTERNAL_ERROR, message } }로 돌려준다. 내부 오류 내용은 응답에 넣지 않고 서버 로그에 남긴다
    violation: 해당 없음
    source: FR1.3, FR3.5, FR5.3
```

## 요약

| 규칙 | 내용 | 출처 |
|---|---|---|
| BR1.1, BR1.2 | 기본 메뉴 3개 넣기, 메뉴 목록 | FR1.1, FR1.2 |
| BR2.1~BR2.7 | 주문 검증(형태, 테이블 번호, 빈 목록, 수량, 메뉴 존재, 같은 메뉴 합치기, 검증 순서) | FR2.1, FR2.3, FR3.4, FR4.2, FR4.4, FR4.9 |
| BR3.1~BR3.4 | 서버 총액, 당시 이름과 가격, 새 주문 상태와 시각, 주문끼리 합치지 않음 | FR3.2, FR3.3, FR4.9 |
| BR4.1 | 처리할 주문 목록 정렬 | FR5.1, FR5.2 |
| BR5.1~BR5.4 | 손님 화면(잘못된 번호, 바로 주문, 실패 안내, 성공 안내) | FR1.3, FR2.2, FR3.1, FR3.5 |
| BR6.1, BR6.2 | 관리자 화면(빈 목록, 새로고침) | FR5.1~FR5.3 |
| BR7.1 | 손님과 관리자 전환 토글 | ADR-004 |
| BR9.1 | 서버 오류 500 | 계약 공통 규칙 |
