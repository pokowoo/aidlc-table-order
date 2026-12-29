# 화면 구성 요소 — U2 u2-cart-order

U1의 손님 화면(GuestPage)을 넓힌다. 규칙은 `rules.md`(BR10.x~BR12.1), 흐름은 `functional-spec.md`를 따른다. 입력: `aidlc/spaces/default/intents/261228-table-order-app/construction/u1-single-order/functional-design/frontend-components.md`(U1 구성), `aidlc/spaces/default/intents/261228-table-order-app/inception/domain-design/components.md`(GuestOrderingUI의 Cart 모듈), `aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md`(C2, C5). U1의 지금 코드 `web/src/pages/GuestPage.tsx`, `web/src/components/MenuRow.tsx`를 보고 연결 지점을 정했다.

## 구성 요소 계층 (U2가 더하는 부분 표시)

```
GuestPage (U1)
 +-- InvalidTableNotice (U1)
 +-- MenuList (U1)
 |     +-- MenuRow (U1, U2가 넓힘)
 |           +-- 이름, 가격, 바로 주문 버튼 (U1)
 |           +-- QuantityPicker (U2: 1~99 고르기, 기본 1)
 |           +-- 담기 버튼 (U2)
 +-- CartPanel (U2)
 |     +-- CartLineRow (U2: 이름, − 버튼, 수량, + 버튼, 줄 금액, X 버튼)
 |     +-- 빈 장바구니 안내 ("장바구니가 비어 있습니다")
 |     +-- 총액
 |     +-- 장바구니 주문 버튼
 +-- StatusMessage (U1: 성공 또는 실패 안내, 장바구니 주문 결과에도 같이 씀)
```

<!-- Text fallback: 손님 화면의 메뉴 줄에 수량 고르기와 담기 버튼이 더해지고, 메뉴 목록 아래에 장바구니 영역(줄 목록, 총액, 주문 버튼)이 더해진다. -->

## 구성 요소별 상태와 입력

| 구성 요소 | 입력(props) | 상태 | 하는 일 |
|---|---|---|---|
| cart 모듈 (`web/src/cart.ts`, 화면 밖) | 없음 | 없음(순수 함수) | `addLine`, `increase`, `decrease`, `removeLine`, `lineAmount`, `cartTotal`, `toOrderItems`, `loadCart(tableNumber)`, `saveCart(tableNumber, cart)`, `clearCart(tableNumber)`. BR10.2~BR10.6 |
| GuestPage | 경로의 tableNumber | U1 상태 + cart, 보내는 중 여부(바로 주문과 장바구니 주문 공통) | 열 때 장바구니 읽기, 바뀔 때마다 저장, 장바구니 주문(BR11.x), 바로 주문 성공 뒤 비우기(BR12.1) |
| MenuRow | menu, 비활성 여부, onOrder, onAdd(menu, quantity) | 고른 수량(기본 1) | 수량 고르기와 담기. 담은 뒤 수량을 1로 되돌림(BR10.1) |
| QuantityPicker | value, onChange | 없음 | 1~99의 선택 목록. 범위 밖 값은 고를 수 없다(BR10.1, FR4.2) |
| CartPanel | cart, 비활성 여부, onIncrease, onDecrease, onRemove, onOrder | 없음 | 줄 목록, 총액, 주문 버튼. 비었으면 안내 |
| CartLineRow | line, onIncrease, onDecrease, onRemove | 없음 | 줄 표시. 1에서 −, 99에서 +는 눌러도 바뀌지 않음(BR10.3) |

## 알림과 안내

- 빈 장바구니 주문: 브라우저 알림 창(`alert`)으로 "메뉴를 먼저 주문한 뒤 결제해 주세요"를 띄운다(BR11.1). 요구사항의 "알림이 뜨고"를 알림 창으로 읽었다.
- 장바구니 주문 성공과 실패: U1과 같은 화면 안 알림 줄(StatusMessage)에 "주문이 완료되었습니다" 또는 "다시 시도해 주세요"(BR11.3, BR11.4).

## API 연결

- 장바구니 주문은 U1의 apiClient `createOrder(tableNumber, items)`를 그대로 쓴다(C2). 새 API는 없다.
- 실패 판단은 U1 apiClient와 같다(BR5.3).

## 입력 검증

- 수량 입력은 선택 목록이라 1~99 밖의 값이 들어올 수 없다.
- 브라우저 저장 값은 믿지 않고 읽을 때 모양을 확인한다(BR10.6).
