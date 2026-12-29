# 엔터티 — U2 u2-cart-order

U2는 서버 쪽 데이터를 새로 만들지 않는다. 주문은 U1이 만든 Order, OrderItem과 C2 API를 그대로 쓴다. U2가 새로 정하는 데이터는 손님 브라우저에 저장하는 장바구니뿐이며, 모양은 계약 C5(`tableOrder.cart.<tableNumber>`)를 따른다. 입력: `aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md`(C2, C5), `aidlc/spaces/default/intents/261228-table-order-app/inception/domain-design/components.md`(GuestOrderingUI의 Cart 모듈), `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md`(FR3.6, FR4.1~FR4.8), `aidlc/spaces/default/intents/261228-table-order-app/construction/u1-single-order/functional-design/entities.md`(Menu).

```yaml
entities:
  - name: Cart
    description: 한 테이블의 장바구니. 브라우저 localStorage에 테이블 번호별로 하나씩 저장한다 (C5)
    storage: browser localStorage, 키 tableOrder.cart.<tableNumber>
    attributes:
      - name: tableNumber
        type: integer
        required: true
        min: 1
        constraints: 저장 값에는 넣지 않고 키 이름으로만 구분한다
      - name: lines
        type: list of CartLine
        required: true
        default: 빈 목록
        constraints: 같은 menuId의 줄은 하나뿐이다. 줄 순서는 처음 담은 순서
    constraints:
      - 저장 값을 읽지 못하거나 형식이 틀리면 빈 장바구니로 시작한다
      - 다른 테이블의 장바구니와 섞이지 않는다
    relationships:
      - CartLine을 0개 이상 가진다 (Cart 1 : CartLine 0..N)

  - name: CartLine
    description: 장바구니의 한 줄. 메뉴 하나와 수량
    attributes:
      - name: menuId
        type: integer
        required: true
        unique: Cart 안에서 유일
        references: Menu.menuId (U1)
      - name: name
        type: string
        required: true
        constraints: 담을 때의 메뉴 이름. 화면 표시용
      - name: price
        type: integer
        required: true
        min: 0
        constraints: 담을 때의 메뉴 가격(원). 화면의 줄 금액과 총액 계산용이며 서버는 쓰지 않는다
      - name: quantity
        type: integer
        required: true
        min: 1
        max: 99
    relationships:
      - Menu 하나를 가리킨다 (CartLine N : Menu 1)

derived_values:
  - name: lineAmount
    of: CartLine
    logic: price x quantity
  - name: cartTotal
    of: Cart
    logic: 모든 줄의 lineAmount 합. 빈 장바구니는 0
```

## 요약

- **Cart**: 테이블 번호별 장바구니. 서버가 아니라 손님 브라우저에만 있다.
- **CartLine**: 메뉴 하나와 수량(1~99). 이름과 가격은 화면 표시용으로 담을 때 함께 적어 둔다. 주문을 보낼 때는 `menuId`와 `quantity`만 보내고, 가격과 총액은 서버가 저장된 메뉴로 다시 계산한다(BR3.1).
- 줄 금액과 총액은 저장하지 않고 화면에서 그때그때 계산한다.
