# 기능 명세 — U1 u1-single-order

U1(줄기 1, 메뉴 보고 한 개 주문하기)의 동작 순서를 정한다. 데이터 모양은 `entities.md`, 판단 규칙은 `rules.md`가 기준이다. 입력: `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work.md`(U1 책임), `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work-story-map.md`(U1 행 17개), `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/domain-design/components.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md`(C1~C3).

## 이 Unit이 만드는 것

- 서버: Express 앱, `bun:sqlite` 파일 하나(메뉴, 주문, 주문 항목 테이블), 기본 메뉴 넣기, C1 메뉴 목록, C2 주문 만들기(검증 전체), C3 처리할 주문 목록, 오류 응답 변환.
- 화면: 경로 `/table/<번호>`와 `/admin`, 전환 토글, 손님 화면의 메뉴 목록과 바로 주문, 관리자 화면의 목록과 새로고침.
- 만들지 않는 것: 장바구니(U2), 상태 변경(U3).

## 흐름 1. 서버 시작

1. `bun:sqlite` 파일을 연다. 테이블이 없으면 메뉴, 주문, 주문 항목 테이블을 만든다.
2. 메뉴가 0개면 기본 메뉴 3개를 넣는다(BR1.1).
3. 라우트(C1~C3)를 붙이고, 규칙 오류는 계약의 400 형식으로, 그 밖의 오류는 500 `INTERNAL_ERROR`로 바꾸는 오류 처리를 붙인다(BR9.1).
4. 포트를 열고 요청을 받는다. 서버를 다시 시작해도 데이터는 파일에 남는다.

## 흐름 2. 메뉴 목록 (C1)

1. `GET /api/menus`를 받는다.
2. MenuCatalog가 메뉴를 menuId 순으로 돌려준다(BR1.2).
3. 200 `{ menus: [...] }`로 응답한다.

## 흐름 3. 주문 만들기 (C2)

1. `POST /api/orders`를 받는다.
2. 검증을 순서대로 한다(BR2.7): 형태(BR2.1) → 테이블 번호(BR2.2) → 빈 목록(BR2.3) → 수량(BR2.4) → 메뉴 존재(BR2.5, MenuCatalog 함수로 확인) → 같은 메뉴 합치기와 합 99 초과(BR2.6). 걸리면 그 오류 하나로 400 응답하고 끝.
3. 합친 항목마다 MenuCatalog의 이름과 가격을 붙이고 총액을 계산한다(BR3.1, BR3.2).
4. 상태 RECEIVED, 주문 시각은 서버 시각으로 주문과 항목을 한 번에 저장한다(BR3.3). 다른 주문과 합치지 않는다(BR3.4).
5. 201 `{ order }`로 응답한다.

## 흐름 4. 처리할 주문 목록 (C3)

1. `GET /api/orders`를 받는다.
2. COMPLETED가 아닌 주문을 항목과 함께, 주문 시각 → 테이블 번호 → 주문 번호 순으로 가져온다(BR4.1).
3. 200 `{ orders: [...] }`로 응답한다. 없으면 빈 배열.

## 흐름 5. 손님 화면에서 메뉴 하나 주문

1. 손님이 `/table/3`을 연다. 번호가 올바르지 않으면 "잘못된 테이블 번호"만 보여 주고 끝(BR5.1).
2. 올바르면 마지막 테이블 번호로 3을 남기고(BR7.1), C1로 메뉴를 불러온다. 실패하면 "다시 시도해 주세요"와 다시 시도 버튼(BR5.3).
3. 메뉴 줄마다 이름, 가격, 주문 버튼을 보여 준다.
4. 손님이 스파게티의 주문 버튼을 누르면 C2에 `{ tableNumber: 3, items: [{ menuId: 1, quantity: 1 }] }`를 보낸다(BR5.2). 보내는 동안 버튼을 잠근다.
5. 성공하면 "주문이 완료되었습니다"(BR5.4), 실패하면 "다시 시도해 주세요"(BR5.3)를 보여 주고 버튼을 푼다.

## 흐름 6. 관리자 화면에서 목록 확인

1. 운영자가 `/admin`을 연다. C3로 목록을 불러온다(BR6.2).
2. 주문마다 테이블 번호, 항목과 수량, 총액, 상태(접수/준비중/완료로 표시), 주문 시각(현지 시각)을 받은 순서대로 보여 준다. 없으면 "처리할 주문이 없습니다"(BR6.1).
3. 새로고침 버튼을 누르면 1을 다시 한다. 실패하면 "다시 시도해 주세요"를 보여 주고 이전 목록은 지운다(BR5.3).

## 흐름 7. 손님과 관리자 전환

1. 화면 위쪽 토글 버튼을 누른다.
2. 손님 화면이면 `/admin`으로, 관리자 화면이면 마지막 테이블 번호의 손님 화면(없으면 `/table/1`)으로 간다(BR7.1).

## 주문 상태

U1에서 주문은 RECEIVED로만 만들어진다. 상태 변경(RECEIVED → PREPARING → COMPLETED)은 U3이 더한다.

```mermaid
stateDiagram-v2
  [*] --> RECEIVED: 주문 만들기 (U1)
  RECEIVED --> PREPARING: 상태 변경 (U3)
  PREPARING --> COMPLETED: 상태 변경 (U3)
  COMPLETED --> [*]
```

<!-- Text fallback: 주문은 RECEIVED로 만들어진다(U1). U3에서 RECEIVED에서 PREPARING, PREPARING에서 COMPLETED로만 바뀐다. -->

## 엔터티 관계 (entities.md에서 옮김)

```mermaid
erDiagram
  ORDER ||--|{ ORDER_ITEM : has
  MENU ||--o{ ORDER_ITEM : "referenced by"
  MENU { integer menuId string name integer price }
  ORDER { integer orderId integer tableNumber integer totalAmount string status string orderedAt }
  ORDER_ITEM { integer orderItemId integer orderId integer menuId string menuName integer unitPrice integer quantity }
```

<!-- Text fallback: 주문 하나는 주문 항목 하나 이상을 가진다. 메뉴 하나는 여러 주문 항목이 가리킬 수 있다. -->

## 규칙 요약 (rules.md에서 옮김)

- 서버: BR1.1~BR1.2 메뉴, BR2.1~BR2.7 주문 검증, BR3.1~BR3.4 저장, BR4.1 목록 정렬, BR9.1 서버 오류.
- 화면: BR5.1~BR5.4 손님 화면, BR6.1~BR6.2 관리자 화면, BR7.1 전환 토글.

## 테스트 범위 (TDD, bun test)

- 저장소 계층: 기본 메뉴 한 번만 넣기, 메뉴 순서, 주문과 항목 저장(당시 이름과 가격), 목록의 완료 제외와 정렬 세 기준(같은 시각을 직접 넣어 테이블 5, 2, 7이 2, 5, 7로 나오는지, 같은 시각과 같은 테이블이면 주문 번호 순).
- API 계층: C1 응답, C2 성공(총액, 요청 가격 무시, 같은 메뉴 합치기)과 오류 코드 7가지(INVALID_REQUEST, INVALID_TABLE_NUMBER, EMPTY_ORDER, INVALID_QUANTITY의 0, 100, 합 99 초과, MENU_NOT_FOUND), 오류 시 저장 안 됨, C3 응답, 예외 시 500 INTERNAL_ERROR.
- 화면은 자동 테스트 없이 Vite 빌드와 로컬 실행으로 확인한다.
