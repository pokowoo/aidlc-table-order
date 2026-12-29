# 작업 단위 의존 관계 — Table Order

입력: `unit-of-work.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/domain-design/components.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md`.

이 문서는 어느 Unit이 어느 Unit에 의존하는지만 적는다. 무엇을 먼저 만들지는 Delivery Planning에서 정한다.

## 의존 관계

- U2 `u2-cart-order`는 U1 `u1-single-order`에 의존한다. 장바구니 주문은 U1이 만든 서버 틀, DB 테이블, 메뉴 조회와 주문 접수 API, 손님 화면 위에 올라간다.
- U3 `u3-order-status`는 U1 `u1-single-order`에 의존한다. 상태 변경은 U1이 만든 주문 저장, 처리할 주문 목록 API, 관리자 화면 위에 올라간다.
- U2와 U3 사이에는 의존이 없다.

```mermaid
graph TD
  u2-cart-order -->|"주문 접수 API와 손님 화면 위에 올라감"| u1-single-order
  u3-order-status -->|"주문 저장과 관리자 화면 위에 올라감"| u1-single-order
```

<!-- Text fallback: u2-cart-order와 u3-order-status가 각각 u1-single-order에 의존한다. u2와 u3 사이에는 의존이 없다. 순환은 없다. -->

## 통합 지점

| 사용하는 Unit | 쓰는 것 | 제공하는 Unit | 방식 |
|---|---|---|---|
| U2 | 메뉴 조회 API, 주문 접수 API(U1이 만든 그대로 사용) | U1 | REST API(같은 서버) |
| U2 | 손님 화면과 화면 틀 | U1 | 같은 React 앱 안의 화면 구성 요소 |
| U3 | 주문 저장소, 처리할 주문 목록 API | U1 | 같은 서버 안의 OrderManagement 함수와 REST API |
| U3 | 관리자 화면과 화면 틀 | U1 | 같은 React 앱 안의 화면 구성 요소 |

주문 접수 API의 검증 전체(빈 목록 거부, 같은 메뉴 합치기 포함)는 U1이 만들고 U2는 고치지 않는다(Contract Design Q4). 서버의 OrderManagement를 넓히는 Unit은 상태 변경 쪽을 더하는 U3뿐이다. 경로와 요청, 응답 형식은 Contract Design에서 정한다.

## 동시에 만들 수 있는 Unit

- U1이 끝난 뒤 U2와 U3은 서로 기다리지 않고 동시에 만들 수 있다. 각 Unit의 코드와 테스트는 자기 코드, U1의 코드, 그때의 프로젝트만으로 통과해야 한다.
- 가능한 순서: U1 → U2 → U3, U1 → U3 → U2, U1 → (U2, U3 동시).

## 연결 블록

```yaml
units:
  - name: u1-single-order
    depends_on: []
  - name: u2-cart-order
    depends_on: [u1-single-order]
  - name: u3-order-status
    depends_on: [u1-single-order]
```
