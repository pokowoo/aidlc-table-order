# 구성 요소 카탈로그 — Table Order

이 문서는 직접 작성할 코드 덩어리(구성 요소)와 각 구성 요소가 맡는 데이터를 정한다. 데이터베이스(`bun:sqlite`)와 브라우저 저장소(localStorage)는 구성 요소가 아니라 구성 요소가 쓰는 외부 의존성이다. 배포 형태(한 프로세스인지 여러 개인지)는 Units Generation에서, 데이터 타입과 검증 상세는 Functional Design에서 정한다.

입력: `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md`(FR1~FR6, NFR1), `aidlc/spaces/default/intents/261228-table-order-app/inception/practices-discovery/team-practices.md`(TypeScript, TDD와 `bun test`, 로컬 실행만), `domain-design-questions.md`(Q1~Q3).

## 카탈로그

```yaml
components:
  - name: MenuCatalog
    summary: 메뉴 목록을 제공하고 처음 실행할 때 기본 메뉴를 넣는다
    behaviour: >
      메뉴 저장소가 비어 있을 때만 스파게티 10000원, 리조또 20000원, 스테이크 30000원을 넣는다(이미 있으면 넣지 않는다).
      메뉴 목록과 메뉴 ID로 메뉴 한 개를 돌려준다. 가격은 원 단위 정수이다. 메뉴를 등록하거나 바꾸는 기능은 없다.
    responsibilities:
      - 기본 메뉴 넣기(FR1.1)
      - 메뉴 목록 조회(FR1.2)
      - 메뉴 ID로 메뉴 찾기(주문 총액 계산과 없는 메뉴 거부에 쓰임)
    depends_on: []
    dependents:
      - component: OrderManagement
        interaction: 주문 항목의 메뉴가 있는지 확인하고 가격과 이름을 가져온다
      - component: GuestOrderingUI
        interaction: 손님 화면에 보여 줄 메뉴 목록을 가져온다
    external_dependencies:
      - name: bun:sqlite
        kind: database
        purpose: 메뉴 저장
    entities:
      - name: Menu
        identifier: menuId
        attributes: [menuId, name, price]

  - name: OrderManagement
    summary: 주문을 받아 저장하고, 처리할 주문 목록을 돌려주고, 주문 상태를 바꾼다
    behaviour: >
      주문을 받을 때 테이블 번호가 1 이상의 정수인지, 항목이 하나 이상인지, 모든 메뉴가 있는지, 수량이 1~99인지 확인하고
      하나라도 어긋나면 주문 전체를 거부한다. 한 요청 안의 같은 메뉴 줄은 한 줄로 합쳐 수량을 더하고, 합이 99를 넘으면 거부한다.
      서로 다른 주문 요청은 합치지 않는다. 총액은 MenuCatalog의 가격 곱하기 수량의 합으로 서버가 계산하며 요청의 가격과 총액은 쓰지 않는다.
      새 주문의 상태는 접수, 주문 시각은 서버 시각(밀리초 단위)이다. 처리할 주문 목록은 완료가 아닌 주문만 주문 시각 오름차순,
      같으면 테이블 번호 오름차순, 그래도 같으면 주문 번호 오름차순으로 돌려준다. 상태는 접수에서 준비중, 준비중에서 완료로만 바꿀 수 있고,
      건너뛰기, 되돌리기, 완료 주문 변경, 없는 상태 값, 없는 주문은 거부하며 저장된 상태를 바꾸지 않는다.
    responsibilities:
      - 주문 접수와 검증(FR2.1, FR2.3, FR3.1, FR3.2, FR3.4, FR4.2, FR4.4, FR4.9)
      - 서버 쪽 총액 계산(FR3.3)
      - 처리할 주문 목록과 정렬(FR5.1, FR5.2, FR6.3)
      - 상태 변경 규칙(FR6.1, FR6.2)
    depends_on:
      - component: MenuCatalog
        interaction: 주문 항목의 메뉴 확인과 가격, 이름 가져오기
        style: sync
    dependents:
      - component: GuestOrderingUI
        interaction: 바로 주문과 장바구니 주문을 보낸다
      - component: AdminOrdersUI
        interaction: 처리할 주문 목록을 가져오고 상태를 바꾼다
    external_dependencies:
      - name: bun:sqlite
        kind: database
        purpose: 주문과 주문 항목 저장
    entities:
      - name: Order
        identifier: orderId
        attributes: [orderId, tableNumber, totalAmount, status, orderedAt]
      - name: OrderItem
        identifier: orderItemId
        attributes: [orderItemId, orderId, menuId, menuName, unitPrice, quantity]
        references:
          - entity: Menu
            owned_by: MenuCatalog
            relationship: 각 주문 항목은 메뉴 하나를 가리키며, 주문 당시의 메뉴 이름과 가격을 함께 남긴다

  - name: GuestOrderingUI
    summary: 손님 화면(/table/번호) — 메뉴 보기, 바로 주문, 장바구니 주문
    behaviour: >
      주소의 테이블 번호가 1 이상의 정수가 아니면 메뉴 대신 잘못된 테이블 번호 안내를 보여 주고 주문 버튼을 두지 않는다.
      메뉴를 불러오지 못하거나 주문이 실패하면 다시 시도해 주세요 안내를 보여 준다. 바로 주문은 언제나 수량 1개이고,
      성공하면 장바구니를 비운다. 장바구니 모듈은 담을 때 수량 1~99(기본 1)를 고르게 하고, 같은 메뉴는 한 줄로 합치며
      합이 99를 넘으면 안내 없이 99로 맞춘다. 줄마다 X 버튼과 − / + 버튼이 있고, 총액을 다시 계산해 보여 준다.
      빈 장바구니로 주문하면 메뉴를 먼저 주문한 뒤 결제해 주세요 알림을 띄우고 요청을 보내지 않는다.
      장바구니는 테이블 번호별로 브라우저에 저장하며, 주문 성공 시 비우고 실패 시 그대로 둔다.
    responsibilities:
      - 메뉴 목록 표시와 불러오기 실패 안내(FR1.3)
      - 잘못된 테이블 번호 안내(FR2.2)
      - 바로 주문과 결과 안내(FR3.1, FR3.5, FR3.6)
      - 장바구니 담기, 수량, 삭제, 총액, 주문, 저장(FR4.1 ~ FR4.8)
    depends_on:
      - component: MenuCatalog
        interaction: 메뉴 목록 가져오기
        style: sync
      - component: OrderManagement
        interaction: 주문 보내기
        style: sync
    dependents:
      - component: AppShell
        interaction: 손님 모드일 때 이 화면을 보여 준다
    external_dependencies:
      - name: 브라우저 localStorage
        kind: other
        purpose: 테이블 번호별 장바구니 저장
    entities:
      - name: Cart
        identifier: tableNumber
        attributes: [tableNumber, lines]
        references:
          - entity: Menu
            owned_by: MenuCatalog
            relationship: 장바구니의 각 줄은 메뉴 하나와 수량을 담는다

  - name: AdminOrdersUI
    summary: 관리자 화면(/admin) — 처리할 주문 목록 보기와 상태 바꾸기
    behaviour: >
      처리할 주문을 테이블 번호, 주문 항목과 수량, 총액, 상태, 주문 시각과 함께 OrderManagement가 돌려준 순서대로 보여 준다.
      주문이 없으면 처리할 주문이 없습니다 한 줄을 보여 준다. 새로고침 버튼을 눌렀을 때만 목록을 다시 불러온다(자동 갱신 없음).
      주문마다 다음 단계로 바꾸는 버튼을 두고, 목록을 불러오지 못하거나 상태 변경이 실패 또는 거부되면 다시 시도해 주세요 안내를 보여 준다.
    responsibilities:
      - 처리할 주문 목록 표시와 빈 목록 문구(FR5.1, FR5.2)
      - 새로고침 버튼과 불러오기 실패 안내(FR5.3)
      - 상태 변경 버튼과 실패 안내(FR6.1, FR6.2, FR6.3)
    depends_on:
      - component: OrderManagement
        interaction: 처리할 주문 목록 가져오기와 상태 바꾸기
        style: sync
    dependents:
      - component: AppShell
        interaction: 관리자 모드일 때 이 화면을 보여 준다
    external_dependencies: []
    entities: []

  - name: AppShell
    summary: React 앱의 틀 — 경로 연결과 손님 또는 관리자 화면 전환 토글 버튼
    behaviour: >
      /table/번호 경로는 GuestOrderingUI를, /admin 경로는 AdminOrdersUI를 보여 준다. 화면 위쪽의 토글 버튼 하나로 손님 화면과
      관리자 화면을 오간다. 관리자에서 손님으로 바꾸면 마지막으로 연 테이블 번호의 손님 화면으로, 처음이면 테이블 1로 간다.
      로그인, 권한 확인, 사용자 인증은 하지 않는다. 토글은 화면 전환일 뿐 접근을 막지 않는다.
    responsibilities:
      - 경로와 화면 연결
      - 손님 또는 관리자 화면 전환 토글
    depends_on:
      - component: GuestOrderingUI
        interaction: 손님 경로와 손님 모드에서 보여 준다
        style: sync
      - component: AdminOrdersUI
        interaction: 관리자 경로와 관리자 모드에서 보여 준다
        style: sync
    dependents: []
    external_dependencies: []
    entities: []
```

## 구성 요소 그림

```mermaid
graph TD
  AppShell -->|"손님 모드 화면"| GuestOrderingUI
  AppShell -->|"관리자 모드 화면"| AdminOrdersUI
  GuestOrderingUI -->|"메뉴 목록"| MenuCatalog
  GuestOrderingUI -->|"주문 보내기"| OrderManagement
  AdminOrdersUI -->|"목록과 상태 변경"| OrderManagement
  OrderManagement -->|"메뉴 확인과 가격"| MenuCatalog
```

<!-- Text fallback: AppShell은 GuestOrderingUI와 AdminOrdersUI를 보여 준다. GuestOrderingUI는 MenuCatalog에서 메뉴 목록을 가져오고 OrderManagement로 주문을 보낸다. AdminOrdersUI는 OrderManagement에서 목록을 가져오고 상태를 바꾼다. OrderManagement는 MenuCatalog에서 메뉴와 가격을 확인한다. 순환 의존은 없다. -->

## 구성 요소 요약

| Component | Purpose | Depends On | Dependents | Entities Owned |
|---|---|---|---|---|
| MenuCatalog | 기본 메뉴 넣기와 메뉴 조회 | 없음 | OrderManagement, GuestOrderingUI | Menu |
| OrderManagement | 주문 접수와 검증, 총액 계산, 처리할 주문 목록, 상태 변경 | MenuCatalog | GuestOrderingUI, AdminOrdersUI | Order, OrderItem |
| GuestOrderingUI | 손님 화면: 메뉴, 바로 주문, 장바구니 | MenuCatalog, OrderManagement | AppShell | Cart |
| AdminOrdersUI | 관리자 화면: 주문 목록, 새로고침, 상태 변경 | OrderManagement | AppShell | 없음 |
| AppShell | 경로 연결과 손님 또는 관리자 전환 토글 | GuestOrderingUI, AdminOrdersUI | 없음 | 없음 |

## 데이터 소유

| Entity | Owning Component | Identifier | Attributes | References |
|---|---|---|---|---|
| Menu | MenuCatalog | menuId | menuId, name, price | 없음 |
| Order | OrderManagement | orderId | orderId, tableNumber, totalAmount, status, orderedAt | 없음 |
| OrderItem | OrderManagement | orderItemId | orderItemId, orderId, menuId, menuName, unitPrice, quantity | Menu(MenuCatalog) |
| Cart | GuestOrderingUI | tableNumber | tableNumber, lines | Menu(MenuCatalog) |

## 외부 의존성

| Component | Dependency | Kind | Purpose |
|---|---|---|---|
| MenuCatalog | bun:sqlite | database | 메뉴 저장 |
| OrderManagement | bun:sqlite | database | 주문과 주문 항목 저장 |
| GuestOrderingUI | 브라우저 localStorage | other | 테이블 번호별 장바구니 저장 |

## 근거

| Component | 따로 두는 이유 |
|---|---|
| MenuCatalog | 메뉴는 처음 한 번 넣은 뒤 바뀌지 않는다. 주문과 바뀌는 이유가 달라 따로 테스트한다(Q1, ADR-001). |
| OrderManagement | 주문 검증, 총액, 정렬, 상태 규칙이 모두 여기 있다. 규칙을 한곳에 모아 서버가 유일한 판단 기준이 된다(ADR-005). |
| GuestOrderingUI | 손님만 쓰는 화면이고 장바구니 데이터를 브라우저에 가진다. 장바구니 규칙은 이 안의 모듈로 두어 화면과 따로 테스트한다(Q2, ADR-002). |
| AdminOrdersUI | 운영자만 쓰는 화면이며 데이터를 갖지 않는다. 손님 화면과 바뀌는 이유가 다르다(Q2, ADR-002). |
| AppShell | 두 화면을 잇는 틀이다. 인증 대신 토글 버튼으로 화면을 오가는 결정이 이 한곳에만 있어, 나중에 인증을 넣을 때 이 부분만 바꾸면 된다(Q2, ADR-004). |

Alternatives Rejected:
- 메뉴와 주문을 하나의 TableOrderService로 두는 안은 메뉴 규칙과 주문 규칙이 섞여 거부했다(ADR-001).
- 장바구니를 별도 구성 요소 Cart로 두는 안은 손님 화면 안에서만 쓰이는데 경계를 하나 늘려 거부했다(ADR-002).
- 주문 항목에 메뉴 ID만 남기는 안은 목록을 보여 줄 때마다 메뉴를 찾아야 해 거부했다(ADR-003).

## Sources

- `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md` — FR1~FR6, NFR1, 제약, 가정(밀리초 단위 주문 시각, 원 단위 정수 가격)
- `aidlc/spaces/default/intents/261228-table-order-app/inception/practices-discovery/team-practices.md` — TypeScript, TDD와 `bun test`, 로컬 실행만
- `aidlc/spaces/default/intents/261228-table-order-app/inception/domain-design/domain-design-questions.md` — Q1(메뉴와 주문 분리), Q2(화면 두 개와 장바구니 모듈, 인증 대신 토글 버튼으로 손님과 관리자 구분), Q3(주문 당시 메뉴 이름과 가격 저장)
- `IDEA.md` — React 앱 하나에 손님 화면과 관리자 화면 두 경로, 로그인 없음
