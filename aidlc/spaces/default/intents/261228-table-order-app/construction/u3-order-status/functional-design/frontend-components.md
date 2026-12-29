# 화면 구성 요소 — U3 u3-order-status

U1의 관리자 화면(AdminPage)을 넓힌다. 규칙은 `rules.md`(BR14.1~BR14.3), 흐름은 `functional-spec.md`를 따른다. 입력: `aidlc/spaces/default/intents/261228-table-order-app/construction/u1-single-order/functional-design/frontend-components.md`(U1 구성), `aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md`(C4). U1의 지금 코드 `web/src/pages/AdminPage.tsx`, `web/src/components/OrderRow.tsx`, `web/src/api.ts`를 보고 연결 지점을 정했다.

## 구성 요소 계층 (U3가 더하는 부분 표시)

```
AdminPage (U1, U3가 넓힘)
 +-- RefreshButton (U1, 보내는 동안 잠금은 U3)
 +-- StatusMessage (U1, 상태 변경 실패 안내에도 씀)
 +-- OrderList (U1)
       +-- OrderRow (U1, U3가 넓힘)
       |     +-- 테이블 번호, 항목과 수량, 총액, 상태, 주문 시각 (U1)
       |     +-- NextStatusButton (U3: "준비중으로" 또는 "완료로")
       +-- EmptyNotice (U1)
```

<!-- Text fallback: 관리자 화면 주문 줄마다 다음 단계 버튼이 더해진다. 상태 변경 실패 안내는 U1의 안내 줄을 같이 쓴다. -->

## 구성 요소별 상태와 입력

| 구성 요소 | 입력(props) | 상태 | 하는 일 |
|---|---|---|---|
| AdminPage | 없음 | U1 상태 + 보내는 중 여부, 안내 문구 | 버튼 처리, C4 호출, 성공 시 줄 바꾸기 또는 빼기(BR14.2), 실패 안내(BR14.3), 보내는 동안 버튼과 새로고침 잠금 |
| OrderRow | order, 비활성 여부, onNextStatus(order) | 없음 | U1 표시에 다음 단계 버튼을 더함. COMPLETED 주문은 목록에 오지 않지만 오더라도 버튼을 보여 주지 않음 |
| nextStatus (`web/src/format.ts` 옆 순수 함수) | status | 없음 | RECEIVED는 PREPARING, PREPARING은 COMPLETED, COMPLETED는 없음. 버튼 글자도 정함 |

## API 연결

- apiClient에 `updateOrderStatus(orderId, status)`를 더한다. C4를 부르고 `{ order }`의 order를 돌려준다. 실패 판단은 U1과 같다(BR5.3).

## 입력 검증

- 화면은 다음 상태를 정해진 값으로만 보낸다. 판단 기준은 서버다(BR13.x).
