# 기능 명세 — U2 u2-cart-order

U2(줄기 2, 장바구니로 여러 개 주문하기)의 동작 순서를 정한다. 데이터 모양은 `entities.md`, 판단 규칙은 `rules.md`가 기준이다. 입력: `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work.md`(U2 책임), `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work-story-map.md`(U2 행 10개), `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/domain-design/components.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md`(C2, C5). 이 Unit에 대응하는 사용자 스토리 문서는 없다(user-stories 단계 건너뜀).

## 이 Unit이 만드는 것

- 장바구니 모듈: 화면 코드와 분리된 순수 TypeScript 모듈. 담기, 수량 늘리고 줄이기, 줄 빼기, 금액 계산, 비우기, 저장 값 읽기와 쓰기(ADR-002). `bun test`로 따로 테스트한다.
- 손님 화면 확장: 메뉴 줄에 수량 고르기와 담기 버튼, 장바구니 영역(줄 목록, 총액, 주문 버튼).
- 바로 주문 성공 뒤 장바구니 비우기(FR3.6).
- 만들지 않는 것: 서버 변경. C2 주문 만들기 API를 그대로 쓴다(Contract Design Q4).

## 흐름 1. 손님 화면 열기

1. 손님이 `/table/3`을 연다. 번호 확인은 U1 그대로(BR5.1).
2. 키 `tableOrder.cart.3`을 읽어 장바구니를 만든다. 없거나 형식이 틀리면 빈 장바구니(BR10.6).
3. 메뉴 목록을 불러온다(U1 흐름 5).
4. 장바구니 영역에 줄 목록과 총액을 보여 준다. 비어 있으면 "장바구니가 비어 있습니다"와 총액 0원.

## 흐름 2. 메뉴 담기

1. 메뉴 줄의 수량 고르기에서 수량을 고른다(1~99, 기본 1, BR10.1).
2. 담기 버튼을 누른다.
3. 같은 메뉴 줄이 있으면 수량을 더하고 99를 넘으면 99로 맞춘다. 없으면 줄 끝에 새 줄(BR10.2). 안내는 없다.
4. 장바구니를 저장하고(BR10.6), 줄 금액과 총액을 다시 보여 준다(BR10.5).
5. 그 메뉴 줄의 수량 고르기는 1로 돌아간다.

## 흐름 3. 장바구니 줄 바꾸기

1. − 버튼: 수량을 하나 줄인다. 1이면 그대로(BR10.3).
2. + 버튼: 수량을 하나 늘린다. 99면 그대로(BR10.3).
3. X 버튼: 그 줄을 뺀다(BR10.4).
4. 어느 경우든 저장하고 금액을 다시 보여 준다.

## 흐름 4. 장바구니 주문

1. 장바구니의 주문 버튼을 누른다.
2. 줄이 0개면 "메뉴를 먼저 주문한 뒤 결제해 주세요" 알림을 띄우고 끝. 요청을 보내지 않는다(BR11.1).
3. 줄이 있으면 C2에 `{ tableNumber: 3, items: [{ menuId, quantity }, ...] }`를 장바구니 순서대로 보낸다(BR11.2). 보내는 동안 장바구니 주문 버튼과 바로 주문 버튼을 잠근다.
4. 성공(201)하면 장바구니를 비우고 저장한 뒤 "주문이 완료되었습니다"를 보여 준다(BR11.3).
5. 실패하면 장바구니를 그대로 두고 "다시 시도해 주세요"를 보여 준다(BR11.4, BR5.3).
6. 버튼 잠금을 푼다.

## 흐름 5. 바로 주문 뒤 장바구니 비우기

1. 손님이 메뉴 줄의 바로 주문 버튼을 누른다(U1 흐름 5, BR5.2). 보내는 항목은 누른 메뉴 하나, 수량 1뿐이며 장바구니 내용은 보내지 않는다.
2. 성공하면 "주문이 완료되었습니다"를 보여 주고 장바구니를 비워 저장한다(BR12.1).
3. 실패하면 "다시 시도해 주세요"를 보여 주고 장바구니는 그대로.

예: 장바구니에 리조또 2개가 있는 상태에서 스파게티를 바로 주문하면 스파게티 1개짜리 주문 하나만 저장되고 장바구니는 비어 있다.

## 장바구니 상태

```mermaid
stateDiagram-v2
  [*] --> Empty: 화면 열기 (저장 값 없음 또는 형식 틀림)
  [*] --> HasLines: 화면 열기 (저장된 줄 있음)
  Empty --> HasLines: 담기
  HasLines --> HasLines: 담기, 수량 바꾸기, 줄 빼기(남은 줄 있음)
  HasLines --> Empty: 마지막 줄 빼기
  HasLines --> Sending: 장바구니 주문
  Sending --> Empty: 주문 성공
  Sending --> HasLines: 주문 실패 (그대로)
  HasLines --> Empty: 바로 주문 성공
  Empty --> Empty: 장바구니 주문 (알림만)
```

<!-- Text fallback: 장바구니는 비어 있음(Empty)과 줄 있음(HasLines) 두 상태다. 담으면 HasLines, 마지막 줄을 빼면 Empty. HasLines에서 주문하면 보내는 중(Sending)이 되고, 성공하면 Empty, 실패하면 HasLines로 돌아간다. 바로 주문이 성공해도 Empty가 된다. Empty에서 주문하면 알림만 뜨고 그대로다. -->

## 엔터티 관계 (entities.md에서 옮김)

```mermaid
erDiagram
  CART ||--o{ CART_LINE : has
  MENU ||--o{ CART_LINE : "referenced by"
  CART { integer tableNumber }
  CART_LINE { integer menuId string name integer price integer quantity }
  MENU { integer menuId string name integer price }
```

<!-- Text fallback: 장바구니 하나는 줄을 0개 이상 가진다. 줄 하나는 메뉴 하나를 가리킨다. -->

## 규칙 요약 (rules.md에서 옮김)

- 장바구니 모듈: BR10.1 수량 고르기, BR10.2 같은 메뉴 합치기와 99 상한, BR10.3 − / +, BR10.4 X, BR10.5 금액, BR10.6 테이블별 저장.
- 장바구니 주문: BR11.1 빈 장바구니 알림, BR11.2 한 번에 주문, BR11.3 성공 시 비우기, BR11.4 실패 시 유지.
- 바로 주문: BR12.1 성공 뒤 장바구니 비우기.

## 테스트 범위 (TDD, bun test)

- 장바구니 모듈(순수 TypeScript): 담기(새 줄, 같은 메뉴 합치기, 60+50이 99), − / +의 경계(1에서 −, 99에서 +), X로 줄 빼기와 총액(스파게티 2, 스테이크 1에서 스테이크를 빼면 20,000원), 총액(스파게티 2, 스테이크 1이면 50,000원), 주문 요청 항목 만들기, 저장 값 읽기(정상, 없음, JSON 아님, 모양 틀림), 테이블별 키 분리.
- 서버 C2는 U1 테스트가 이미 확인한다(빈 목록 거부, 같은 메뉴 합치기). U2는 서버를 바꾸지 않는다.
- 화면(수량 고르기, 장바구니 영역, 알림, 바로 주문 뒤 비우기)은 자동 테스트 없이 Vite 빌드와 로컬 실행으로 확인한다.
