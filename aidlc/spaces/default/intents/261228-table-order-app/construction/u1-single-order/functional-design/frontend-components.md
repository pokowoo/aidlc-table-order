# 화면 구성 요소 — U1 u1-single-order

React 앱 하나의 구성이다. 규칙은 `rules.md`(BR5.x, BR6.x, BR7.1), 흐름은 `functional-spec.md`를 따른다. 입력: `aidlc/spaces/default/intents/261228-table-order-app/inception/domain-design/components.md`(GuestOrderingUI, AdminOrdersUI, AppShell), `aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md`.

## 구성 요소 계층

```
App (AppShell)
 +-- Header: 앱 이름, ModeToggle(손님/관리자 전환 버튼)
 +-- 경로 /table/:tableNumber -> GuestPage
 |     +-- InvalidTableNotice (번호가 틀렸을 때만)
 |     +-- MenuList
 |     |     +-- MenuRow (이름, 가격, 주문 버튼)
 |     +-- StatusMessage (성공 또는 실패 안내)
 +-- 경로 /admin -> AdminPage
 |     +-- RefreshButton
 |     +-- StatusMessage (실패 안내)
 |     +-- OrderList
 |           +-- OrderRow (테이블 번호, 항목과 수량, 총액, 상태, 주문 시각)
 |           +-- EmptyNotice ("처리할 주문이 없습니다")
 +-- 그 밖의 경로 -> /table/1로 보냄
```

<!-- Text fallback: App 아래에 머리 줄(전환 버튼), 손님 화면(메뉴 목록, 안내), 관리자 화면(새로고침, 주문 목록) 경로가 있다. -->

## 구성 요소별 상태와 입력

| 구성 요소 | 입력(props) | 상태 | 하는 일 |
|---|---|---|---|
| ModeToggle | 지금 경로 | 없음 | 손님이면 /admin, 관리자면 마지막 테이블(기본 1)로 이동(BR7.1) |
| GuestPage | 경로의 tableNumber | menus, loadState(불러오는 중/완료/실패), message, sendingMenuId | 번호 확인(BR5.1), 마지막 테이블 저장, 메뉴 불러오기, 바로 주문(BR5.2~BR5.4) |
| MenuRow | menu, 비활성 여부, onOrder | 없음 | 이름, 가격(예: 10,000원), 주문 버튼 |
| AdminPage | 없음 | orders, loadState, message | 열 때와 새로고침 때 C3 불러오기(BR6.2), 실패 안내 |
| OrderRow | order | 없음 | 상태 한글 표시(RECEIVED 접수, PREPARING 준비중, COMPLETED 완료), 시각 현지 표시 |
| StatusMessage | 문구, 종류(성공/실패) | 없음 | 화면 안 알림 줄 |

## API 연결

- 화면은 API 호출 함수 한 곳(apiClient)을 통해 C1~C3를 부른다. 이 함수는 2xx가 아니거나 JSON이 아니거나 네트워크 오류면 실패로 돌려준다(BR5.3).
- U2는 MenuRow에 담기 동작을, U3는 OrderRow에 상태 변경 버튼을 붙인다. 이 연결은 계약이 아니며 각 Unit의 Functional Design에서 정한다.

## 입력 검증

- 손님 화면의 입력은 경로의 테이블 번호뿐이다. 숫자로만 된 1 이상의 정수인지 확인한다(BR5.1).
- 수량 입력은 U2에서 생긴다.
