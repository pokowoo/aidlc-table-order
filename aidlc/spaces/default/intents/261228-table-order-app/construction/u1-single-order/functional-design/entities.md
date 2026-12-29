# 엔터티 — U1 u1-single-order

U1이 다루는 데이터의 모양이다. 아래 YAML이 기준이고, 표는 요약이다. 입력: `aidlc/spaces/default/intents/261228-table-order-app/inception/domain-design/components.md`(Menu, Order, OrderItem 소유), `aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md`(공통 스키마), `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work-story-map.md`.

```yaml
entities:
  - name: Menu
    owner: MenuCatalog
    description: 손님이 주문할 수 있는 메뉴. 처음 실행할 때 3개를 넣고 바뀌지 않는다.
    attributes:
      - { name: menuId, type: integer, required: true, unique: true, constraints: "1 이상, 저장 순서대로 1부터 늘어남" }
      - { name: name, type: text, required: true, unique: true, constraints: "비어 있지 않음" }
      - { name: price, type: integer, required: true, min: 0, constraints: "원 단위 정수" }
    seed:
      - { name: 스파게티, price: 10000 }
      - { name: 리조또, price: 20000 }
      - { name: 스테이크, price: 30000 }
    relationships: []

  - name: Order
    owner: OrderManagement
    description: 테이블 하나가 한 번에 보낸 주문. 서로 다른 요청은 언제나 다른 주문이다.
    attributes:
      - { name: orderId, type: integer, required: true, unique: true, constraints: "1 이상, 저장 순서대로 늘어남. 정렬의 마지막 기준" }
      - { name: tableNumber, type: integer, required: true, min: 1 }
      - { name: totalAmount, type: integer, required: true, min: 0, constraints: "항목의 unitPrice 곱하기 quantity의 합, 서버 계산" }
      - { name: status, type: enum, required: true, allowed: [RECEIVED, PREPARING, COMPLETED], default: RECEIVED }
      - { name: orderedAt, type: timestamp, required: true, constraints: "서버가 받은 시각, 밀리초 단위 UTC" }
    constraints:
      - "항목(OrderItem)이 하나 이상 있다"
      - "같은 menuId의 항목은 한 주문 안에 한 줄뿐이다"
    relationships:
      - { to: OrderItem, cardinality: "1 to 1..N", direction: "Order가 OrderItem을 가진다" }

  - name: OrderItem
    owner: OrderManagement
    description: 주문 안의 한 줄. 주문 당시의 메뉴 이름과 가격을 함께 남긴다(ADR-003).
    attributes:
      - { name: orderItemId, type: integer, required: true, unique: true }
      - { name: orderId, type: integer, required: true, references: Order.orderId }
      - { name: menuId, type: integer, required: true, references: Menu.menuId }
      - { name: menuName, type: text, required: true, constraints: "주문 당시 Menu.name 복사본" }
      - { name: unitPrice, type: integer, required: true, min: 0, constraints: "주문 당시 Menu.price 복사본" }
      - { name: quantity, type: integer, required: true, min: 1, max: 99 }
    constraints:
      - "(orderId, menuId) 조합은 한 번만 나온다"
    relationships:
      - { to: Order, cardinality: "N to 1", direction: "OrderItem은 Order 하나에 속한다" }
      - { to: Menu, cardinality: "N to 1", direction: "OrderItem은 Menu 하나를 가리킨다(MenuCatalog 소유, 함수로만 확인)" }
```

## 요약

| 엔터티 | 소유 | 핵심 속성 | 메모 |
|---|---|---|---|
| Menu | MenuCatalog | menuId, name, price | 기본 메뉴 3개, 바뀌지 않음 |
| Order | OrderManagement | orderId, tableNumber, totalAmount, status, orderedAt | 상태는 RECEIVED로 시작. U1은 상태를 바꾸지 않음(U3) |
| OrderItem | OrderManagement | menuId, menuName, unitPrice, quantity | 주문 당시 이름과 가격을 남김 |

장바구니(Cart)는 U2가 소유하므로 여기에 없다. 상태 변경 규칙은 U3이 더한다.
