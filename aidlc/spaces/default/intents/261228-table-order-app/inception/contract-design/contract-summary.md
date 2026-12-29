# 계약 요약 — Table Order

화면(React 앱, `web/`)과 서버(Express API, `server/`)가 주고받는 형식을 고정한다. 세 Unit이 같은 계약을 보고 따로 만들 수 있게 하는 것이 목적이다.

입력: `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work.md`(U1~U3과 실행 형태), `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work-dependency.md`(U2와 U3이 U1에 의존), `aidlc/spaces/default/intents/261228-table-order-app/inception/domain-design/components.md`(Menu, Order, OrderItem, Cart), `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md`(FR1~FR6), `contract-design-questions.md`(Q1~Q3 모두 A).

## 공통 규칙

- **방식**: 같은 서버의 REST API. 개발할 때 화면은 Vite 개발 서버가 `/api` 요청을 API 서버로 넘긴다. 외부 공개 API는 없다.
- **형식**: 요청과 응답 본문은 JSON, 필드 이름은 camelCase.
- **금액**: 원 단위 정수.
- **주문 시각**: `orderedAt`은 서버 시각을 밀리초까지 담은 ISO 8601 UTC 문자열(예: `2026-12-28T08:30:00.123Z`). 화면이 현지 시각으로 바꿔 보여 준다.
- **주문 상태 값**: `RECEIVED`(접수), `PREPARING`(준비중), `COMPLETED`(완료). 화면에서만 한글로 보여 준다(Q2).
- **오류 응답**: 모든 오류는 아래 상태 코드와 `{ "error": { "code": "...", "message": "..." } }` 본문을 돌려준다(Q1). 테스트는 `code`로 어떤 규칙에 걸렸는지 확인한다. 화면은 오류 코드와 관계없이 "다시 시도해 주세요"를 보여 준다(FR3.5, FR4.7, FR5.3, FR6.2).
- **버전**: 로컬에서 한 앱만 쓰므로 버전 번호를 두지 않는다.
- **서버 오류와 실패 판단**: 서버에서 예상하지 못한 오류(예: 저장소 쓰기 실패)가 나면 500과 `INTERNAL_ERROR` 본문을 돌려준다. 화면은 2xx가 아닌 모든 응답을, 본문이 없거나 JSON이 아니어도 실패로 다룬다. 서버에 닿지 못한 경우(서버가 꺼져 Vite 프록시가 본문 없는 500을 돌려주는 경우 포함)도 실패이며, 이때도 "다시 시도해 주세요"를 보여 준다(FR1.3, FR4.7, FR5.3).
- **재시도**: 서버와 화면 모두 자동으로 다시 시도하지 않는다. 손님과 운영자가 안내를 보고 직접 다시 시도한다.
- **명세 읽는 법**: 아래 공통 스키마 블록과 C1~C4 블록은 합쳐서 하나의 API 명세로 읽는다. C1~C4의 `$ref`는 공통 스키마 블록을 가리키고, `/api/orders` 경로는 C2(POST)와 C3(GET)에 나뉘어 있다. 이 앱은 명세 검사 도구나 자동 코드 생성을 쓰지 않는다.

### 오류 코드

| code | HTTP | 언제 | 요구사항 |
|---|---|---|---|
| `INVALID_REQUEST` | 400 | 본문이 JSON이 아니거나 필드 형태가 틀림(예: `items`가 배열이 아님) | FR2.3, FR3.4 |
| `INVALID_TABLE_NUMBER` | 400 | `tableNumber`가 1 이상의 정수가 아님 | FR2.1, FR2.3 |
| `EMPTY_ORDER` | 400 | `items`가 빈 배열 | FR4.4 |
| `INVALID_QUANTITY` | 400 | 항목 수량이 1~99의 정수가 아니거나, 같은 메뉴를 합친 수량이 99를 넘음 | FR4.2, FR4.9 |
| `MENU_NOT_FOUND` | 400 | 저장되지 않은 `menuId`가 있음 | FR3.4 |
| `INVALID_STATUS` | 400 | `status`가 세 상태 값이 아님 | FR6.2 |
| `ORDER_NOT_FOUND` | 404 | 저장되지 않은 `orderId` | FR6.2 |
| `INVALID_STATUS_TRANSITION` | 409 | 건너뛰기, 되돌리기, 완료 주문 변경, 같은 상태로 바꾸기 | FR6.1, FR6.2 |
| `INTERNAL_ERROR` | 500 | 서버에서 예상하지 못한 오류 | FR1.3, FR4.7, FR5.3 |

코드 사이의 경계:
- 필드가 없거나 JSON 타입이 숫자가 아니면(`"3"` 같은 문자열 포함) `INVALID_REQUEST`.
- 숫자이지만 정수가 아니거나(`1.5`) 범위를 벗어나면 `INVALID_TABLE_NUMBER` 또는 `INVALID_QUANTITY`.
- 경로의 `orderId`가 양의 정수 모양이 아니면(`abc`, `0`) `INVALID_REQUEST`, 모양은 맞지만 저장되지 않았으면 `ORDER_NOT_FOUND`.
- C4의 `status`가 없거나 비어 있거나(`""`) 문자열이 아니면(`5`, `null`) 사용자 입력 잘못이므로 400 `INVALID_REQUEST`, 문자열이지만 세 상태 값이 아니면(`CANCELLED`) 400 `INVALID_STATUS`.

하나라도 어긋나면 주문 전체를 거부하고 아무것도 저장하지 않는다. 여러 규칙에 동시에 걸리면 위 표의 순서대로 처음 걸린 규칙 하나만 돌려준다.

## 계약 목록

| # | Provider Unit | Consumer | Mechanism | Owner |
|---|---|---|---|---|
| C1 | U1 u1-single-order (MenuCatalog) | U1 손님 화면, U2 장바구니 화면 | REST `GET /api/menus` | U1 |
| C2 | U1 u1-single-order (OrderManagement) | U1 손님 화면(바로 주문), U2 장바구니 주문 | REST `POST /api/orders` | U1 |
| C3 | U1 u1-single-order (OrderManagement) | U1 관리자 화면, U3 관리자 화면 | REST `GET /api/orders` | U1 |
| C4 | U3 u3-order-status (OrderManagement) | U3 관리자 화면 | REST `PATCH /api/orders/{orderId}/status` | U3 |
| C5 | U2 u2-cart-order (GuestOrderingUI 장바구니 모듈) | U2 장바구니 화면, U2 바로 주문 뒤 비우기 | 브라우저 localStorage 공유 스키마 | U2 |

### 공통 스키마

```yaml
openapi: 3.0.3
info:
  title: Table Order API - shared components
  version: "1"
components:
  schemas:
    Menu:
      type: object
      required: [menuId, name, price]
      properties:
        menuId: { type: integer, minimum: 1 }
        name: { type: string }
        price: { type: integer, minimum: 0, description: 원 단위 정수 }
    OrderStatus:
      type: string
      enum: [RECEIVED, PREPARING, COMPLETED]
    OrderItem:
      type: object
      required: [menuId, menuName, unitPrice, quantity]
      properties:
        menuId: { type: integer }
        menuName: { type: string, description: 주문 당시 메뉴 이름 }
        unitPrice: { type: integer, description: 주문 당시 메뉴 가격 }
        quantity: { type: integer, minimum: 1, maximum: 99 }
    Order:
      type: object
      required: [orderId, tableNumber, items, totalAmount, status, orderedAt]
      properties:
        orderId: { type: integer, minimum: 1, description: 저장 순서대로 늘어나는 주문 번호 }
        tableNumber: { type: integer, minimum: 1 }
        items:
          type: array
          minItems: 1
          items: { $ref: '#/components/schemas/OrderItem' }
        totalAmount: { type: integer, description: unitPrice 곱하기 quantity의 합, 서버 계산 }
        status: { $ref: '#/components/schemas/OrderStatus' }
        orderedAt: { type: string, format: date-time, description: 밀리초까지 담은 UTC 시각 }
    Error:
      type: object
      required: [error]
      properties:
        error:
          type: object
          required: [code, message]
          properties:
            code:
              type: string
              enum: [INVALID_REQUEST, INVALID_TABLE_NUMBER, EMPTY_ORDER, INVALID_QUANTITY, MENU_NOT_FOUND, INVALID_STATUS, ORDER_NOT_FOUND, INVALID_STATUS_TRANSITION, INTERNAL_ERROR]
            message: { type: string }
```

### C1 메뉴 목록

```yaml
paths:
  /api/menus:
    get:
      summary: 메뉴 목록 (FR1.2)
      responses:
        "200":
          description: menuId 오름차순 메뉴 목록. 처음 실행 때 넣은 스파게티 10000, 리조또 20000, 스테이크 30000
          content:
            application/json:
              schema:
                type: object
                required: [menus]
                properties:
                  menus:
                    type: array
                    items: { $ref: '#/components/schemas/Menu' }
```

### C2 주문 만들기

바로 주문(U1)과 장바구니 주문(U2)은 같은 요청 형식을 쓴다. 요청은 처음부터 항목 목록을 받고, U1이 이 계약의 검증 전체(빈 목록 거부, 같은 메뉴 줄 합치기, 합친 수량 99 초과 거부 포함)를 처음부터 만든다(Q4). U2는 이 API를 그대로 쓰고 화면 쪽 장바구니만 만든다. 바로 주문은 항목 하나, 수량 1을 보낸다. 요청에 가격이나 총액이 있어도 서버는 쓰지 않는다(FR3.3).

```yaml
paths:
  /api/orders:
    post:
      summary: 주문 만들기 (FR2.1, FR2.3, FR3.1~FR3.4, FR4.2, FR4.4, FR4.9)
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [tableNumber, items]
              properties:
                tableNumber: { type: integer, minimum: 1 }
                items:
                  type: array
                  items:
                    type: object
                    required: [menuId, quantity]
                    properties:
                      menuId: { type: integer }
                      quantity: { type: integer, minimum: 1, maximum: 99 }
            example:
              tableNumber: 3
              items:
                - { menuId: 1, quantity: 2 }
                - { menuId: 3, quantity: 1 }
      responses:
        "201":
          description: >
            저장된 주문. status는 RECEIVED, orderedAt은 서버가 받은 시각.
            같은 menuId 줄은 한 줄로 합쳐 수량을 더한다. 서로 다른 요청은 합치지 않고 언제나 새 주문이다.
          content:
            application/json:
              schema:
                type: object
                required: [order]
                properties:
                  order: { $ref: '#/components/schemas/Order' }
        "400":
          description: INVALID_REQUEST, INVALID_TABLE_NUMBER, EMPTY_ORDER, INVALID_QUANTITY, MENU_NOT_FOUND
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Error' }
```

### C3 처리할 주문 목록

```yaml
paths:
  /api/orders:
    get:
      summary: 처리할 주문 목록 (FR5.1, FR5.2, FR6.3)
      responses:
        "200":
          description: >
            COMPLETED가 아닌 주문만. 정렬은 orderedAt 오름차순, 같으면 tableNumber 오름차순,
            그래도 같으면 orderId 오름차순. 주문이 없으면 빈 배열.
          content:
            application/json:
              schema:
                type: object
                required: [orders]
                properties:
                  orders:
                    type: array
                    items: { $ref: '#/components/schemas/Order' }
```

### C4 주문 상태 바꾸기

```yaml
paths:
  /api/orders/{orderId}/status:
    patch:
      summary: 주문 상태 바꾸기 (FR6.1, FR6.2)
      parameters:
        - name: orderId
          in: path
          required: true
          schema: { type: integer }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [status]
              properties:
                status: { $ref: '#/components/schemas/OrderStatus' }
            example: { status: PREPARING }
      responses:
        "200":
          description: 바뀐 주문. 허용되는 변경은 RECEIVED에서 PREPARING, PREPARING에서 COMPLETED 두 가지뿐
          content:
            application/json:
              schema:
                type: object
                required: [order]
                properties:
                  order: { $ref: '#/components/schemas/Order' }
        "400":
          description: INVALID_STATUS 또는 INVALID_REQUEST. 저장된 상태는 그대로
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Error' }
        "404":
          description: ORDER_NOT_FOUND
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Error' }
        "409":
          description: INVALID_STATUS_TRANSITION (건너뛰기, 되돌리기, 완료 주문 변경, 같은 상태로 바꾸기). 저장된 상태는 그대로
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Error' }
```

FR6.2의 다섯 가지 거부와 이 계약의 응답:

| 요청 | 응답 |
|---|---|
| 건너뛰기: RECEIVED 주문을 COMPLETED로 | 409 `INVALID_STATUS_TRANSITION` |
| 되돌리기: PREPARING 주문을 RECEIVED로 | 409 `INVALID_STATUS_TRANSITION` |
| 완료 주문 변경: COMPLETED 주문을 PREPARING으로 | 409 `INVALID_STATUS_TRANSITION` |
| 없는 상태 값: `CANCELLED` 등 | 400 `INVALID_STATUS` |
| 없는 주문: 저장되지 않은 orderId | 404 `ORDER_NOT_FOUND` |

요구사항의 다섯 가지 말고도, 지금과 같은 상태로 바꾸는 요청(예: RECEIVED를 RECEIVED로)도 409 `INVALID_STATUS_TRANSITION`이다.

### C5 장바구니 브라우저 저장

```yaml
shared-schema:
  name: cart-storage
  store: browser localStorage
  key: "tableOrder.cart.<tableNumber>"   # 예: tableOrder.cart.3 (FR4.8 테이블 번호별)
  value:
    type: object
    required: [lines]
    properties:
      lines:
        type: array
        items:
          type: object
          required: [menuId, name, price, quantity]
          properties:
            menuId: { type: integer }
            name: { type: string, description: 화면 표시용 }
            price: { type: integer, description: 화면 총액 표시용, 서버는 쓰지 않음 }
            quantity: { type: integer, minimum: 1, maximum: 99 }
  rules:
    - 같은 menuId는 한 줄. 더할 때 합이 99를 넘으면 99로 맞춤 (FR4.1, FR4.2)
    - 주문 성공 뒤 그 테이블의 키를 비움 (FR3.6, FR4.5)
    - 주문 실패 시 그대로 둠 (FR4.7)
    - 값을 읽지 못하면(형식이 틀리면) 빈 장바구니로 시작
```

AppShell이 기억하는 마지막 테이블 번호(관리자에서 손님 화면으로 돌아갈 곳, ADR-004)는 화면 안의 상태이며 계약이 아니다. 저장 위치는 Functional Design에서 정한다.

## 계약이 아닌 연결

`unit-of-work-dependency.md`의 통합 지점 가운데 코드 안에서 이어지는 연결은 이 문서의 계약이 아니다(Q5). 각 Unit의 Functional Design에서 그때의 실제 코드를 보고 정한다.
- U2가 U1 손님 화면의 메뉴 줄에 붙이는 담기 동작과 수량 고르기
- U2가 U1의 바로 주문 성공 뒤에 붙이는 장바구니 비우기(FR3.6)
- U3이 U1 관리자 화면의 주문 줄에 붙이는 상태 변경 버튼
- U3이 서버 안에서 쓰는 U1의 주문 저장 함수

## 계약 소유 규칙

- 각 계약은 표의 Owner Unit이 정하고 고친다. C1~C3은 U1, C4는 U3, C5는 U2가 소유한다.
- C2는 U1이 형식과 검증 전체를 한 번에 만든다. U2는 C2를 고치지 않고 그대로 쓴다.
- 필드를 더하는 변경은 안전하다. 화면은 모르는 필드를 무시한다.
- 필드를 빼거나 이름, 의미, 오류 코드를 바꾸는 변경은 깨는 변경이다. 이 계약 문서를 먼저 고치고, 그 계약을 쓰는 Unit의 테스트를 함께 고친다.

## 남은 질문

| Contract | Question | Blocks |
|---|---|---|
| C3 | 주문이 아주 많을 때 목록을 나눠 보여 주는가. 요구사항에 없으므로 지금은 처리할 주문 전체를 돌려준다. | 없음 |

## Sources

- `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work.md` — Unit 범위와 실행 형태
- `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work-dependency.md` — 통합 지점과 의존 관계
- `aidlc/spaces/default/intents/261228-table-order-app/inception/domain-design/components.md` — Menu, Order, OrderItem, Cart 모양
- `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md` — FR1~FR6의 통과 기준
- `aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-design-questions.md` — Q1(상태 코드와 오류 코드 본문), Q2(영어 상태 코드), Q3(PATCH로 바꿀 상태 보내기), Q4(U1이 주문 검증 전체를 만듦), Q5(코드 안 연결은 계약이 아님), Q6(명세 블록을 합쳐 읽음)
- 승인 게이트에서 받은 수정 요청 — 서버 오류는 500으로 돌려줌(INTERNAL_ERROR)
