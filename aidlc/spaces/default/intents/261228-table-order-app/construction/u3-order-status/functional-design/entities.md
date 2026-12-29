# 엔터티 — U3 u3-order-status

U3는 새 엔터티를 만들지 않는다. U1이 만든 Order의 `status`를 바꾸는 규칙과 그 요청만 더한다. Order, OrderItem의 모양은 `aidlc/spaces/default/intents/261228-table-order-app/construction/u1-single-order/functional-design/entities.md`가 기준이다. 입력: `aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md`(C4, OrderStatus), `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md`(FR6.1~FR6.3), `aidlc/spaces/default/intents/261228-table-order-app/inception/domain-design/components.md`(OrderManagement).

```yaml
entities:
  - name: Order
    description: U1이 정의한 주문. U3는 status 하나만 바꾼다. 다른 속성은 바꾸지 않는다
    owner_unit: u1-single-order
    attributes:
      - name: status
        type: enum
        required: true
        allowed_values: [RECEIVED, PREPARING, COMPLETED]
        default: RECEIVED
        constraints: 바뀌는 길은 RECEIVED에서 PREPARING, PREPARING에서 COMPLETED 두 가지뿐이다 (BR13.5)
    relationships:
      - OrderItem을 1개 이상 가진다 (U1 그대로)

  - name: StatusChangeRequest
    description: C4 요청 본문. 저장하지 않는 입력 값이다
    attributes:
      - name: orderId
        type: integer
        required: true
        min: 1
        constraints: 경로 /api/orders/{orderId}/status에서 온다
      - name: status
        type: string
        required: true
        allowed_values: [RECEIVED, PREPARING, COMPLETED]
```

## 요약

- 저장되는 데이터는 바뀌지 않는다. 테이블, 열, 새 속성은 없다.
- Order의 상태는 `RECEIVED`(접수) → `PREPARING`(준비중) → `COMPLETED`(완료)로 한 단계씩만 바뀐다.
- `COMPLETED`가 된 주문은 U1의 처리할 주문 목록(BR4.1)에서 빠진다.
