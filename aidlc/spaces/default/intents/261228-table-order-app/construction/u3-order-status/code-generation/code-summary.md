# 코드 요약 — U3 u3-order-status

승인된 `code-generation-plan.md`의 1~10단계를 순서대로 실행했다. 테스트 방식은 Testing Contract의 TDD(저장소 계층, API 계층 순서로 Red → Green → Refactor)이고, 화면은 팀 관행에 따라 자동 테스트 없이 `vite build`로 확인했다.

## 만든 파일

| 파일 | 내용 |
|---|---|
| `server/src/statusChange.ts` | `validateStatusChange(orderIdParam, body)`(BR13.1 주문 번호 모양, BR13.2 status 형태, BR13.3 상태 값을 이 순서로 검사, 처음 걸린 오류 하나), `canTransition(from, to)`(BR13.5 한 단계 앞으로만). 객체 확인용 작은 함수 `isPlainObject`를 이 파일 안에 둠 |
| `server/tests/status.repository.test.ts` | 저장소 계층 테스트 7개 |
| `server/tests/status.api.test.ts` | API 계층 테스트 23개 |

## 고친 파일

| 파일 | 바뀐 내용 |
|---|---|
| `server/src/repository.ts` | `findOrder(orderId): Order \| null`, `updateOrderStatus(orderId, from, to): Order \| null` 추가. 조건부 변경은 `UPDATE orders SET status = ? WHERE order_id = ? AND status = ?`이고 바뀐 행 수(`changes`)로 판단. 주문 행에 항목을 붙이는 `withItems`를 만들어 `listOpenOrders`와 `findOrder`가 같이 씀 |
| `server/src/app.ts` | C4 `PATCH /api/orders/:orderId/status` 라우트를 C3 뒤, 마지막 `/api` 404 처리 앞에 추가. 순서: `validateStatusChange` → `findOrder`(없으면 404) → `canTransition`(안 되면 409) → `updateOrderStatus`(`null`이면 409) → 200 `{ order: toOrderResponse(order) }`. 뒤의 세 단계는 `changeOrderStatus` 함수로 묶음. 오류는 `ApiError`로 던져 U1의 `handleError`가 바꿈 |
| `web/src/api.ts` | `apiClient.updateOrderStatus(orderId, status)` 추가. C4를 `PATCH`로 부르고 `{ order }`의 order를 돌려줌. 실패 판단은 U1의 `request`를 그대로 씀 |
| `web/src/format.ts` | `nextStatus(status)`(RECEIVED는 PREPARING, PREPARING은 COMPLETED, COMPLETED는 `null`), `nextStatusLabel(status)`("준비중으로", "완료로") 추가 |
| `web/src/components/OrderRow.tsx` | 입력 `disabled`, `onNextStatus(order)` 추가. 다음 상태가 있을 때만 버튼(`data-testid="order-row-next-status-button"`)을 보여 줌. U1 표시는 그대로 |
| `web/src/pages/AdminPage.tsx` | `sending` 상태로 보내는 동안 모든 상태 버튼과 새로고침 버튼을 잠금(BR14.1). 성공하면 응답의 주문으로 그 줄을 바꾸고 COMPLETED면 목록에서 뺌, 목록이 비면 U1의 "처리할 주문이 없습니다"(BR14.2). 실패하면 새로고침 버튼 아래, 목록 위의 안내 줄(StatusMessage)에 "다시 시도해 주세요"를 보여 주고 줄은 그대로 둠(BR14.3). 다음 버튼을 누를 때와 새로고침 때 안내를 지움 |
| `web/src/styles.css` | `.order-row-actions`, `.order-row-next-status` 스타일 추가 |

U1·U2 테스트 파일, `.gitignore`, `AGENTS.md`, `IDEA.md`는 건드리지 않았다. 데이터 모델 요소(테이블, 열, 속성)는 더하지 않았다.

## 주요 결정

- 주문 번호는 `^[1-9][0-9]*$`에 맞고 `Number.isSafeInteger`인 값만 받는다(리뷰 지적 2). `007`, `0`, `abc`, `1.5`, `-1`, `99999999999999999999`는 400 `INVALID_REQUEST`.
- JSON이 아닌 본문은 U1의 `express.json` 해석 오류 처리가 라우트보다 먼저 400 `INVALID_REQUEST`로 돌려준다. BR13.2가 BR13.4보다 앞이므로 검증 순서와 맞는다.
- 조건부 변경은 확인한 지금 상태(`current.status`)를 `from`으로 넘긴다. 확인 뒤 상태가 바뀌어 아무 행도 바뀌지 않으면 409 `INVALID_STATUS_TRANSITION`(BR13.6).
- 화면은 성공하면 목록 전체를 다시 부르지 않고 응답의 주문으로 그 줄만 바꾼다(계획의 가정). 버튼을 누른 결과이므로 자동 갱신 금지(BR6.2)와 어긋나지 않는다.
- 상태 변경 실패 안내는 목록을 불러온 상태(`loaded`)에서만 보인다. 목록 불러오기 실패 안내와 겹쳐 나오지 않는다.

## TDD 기록

### 기준선 (변경 전)

`bun test ./server/tests/repository.test.ts ./server/tests/api.test.ts ./web/tests/cart.test.ts` → 71 pass, 0 fail.

### 저장소 계층

**Red** — `bun test ./server/tests/status.repository.test.ts`

```
TypeError: repository.updateOrderStatus is not a function. (In 'repository.updateOrderStatus(999, "RECEIVED", "PREPARING")', 'repository.updateOrderStatus' is undefined)
      at <anonymous> (C:\Users\djldw\aidlc-table-order\server\tests\status.repository.test.ts:60:23)
(fail) updateOrderStatus (BR13.6 조건부 변경) > 없는 주문은 null [0.37ms]
...
TypeError: repository.updateOrderStatus is not a function. (In 'repository.updateOrderStatus(done.orderId, "RECEIVED", "PREPARING")', 'repository.updateOrderStatus' is undefined)
      at <anonymous> (C:\Users\djldw\aidlc-table-order\server\tests\status.repository.test.ts:77:16)
(fail) 완료된 주문 (FR6.3) > COMPLETED로 바꾼 주문은 listOpenOrders()에서 빠진다 [1.19ms]
 0 pass
 7 fail
Ran 7 tests across 1 file. [25.00ms]
```

`findOrder` 테스트 2개도 같은 이유(`repository.findOrder is not a function`)로 실패했다.

**Green** — `findOrder`, `updateOrderStatus`를 더한 뒤 같은 명령: 7 pass, 0 fail.

**Refactor** — `withItems`로 정리한 뒤 `bun test ./server/tests/repository.test.ts ./server/tests/status.repository.test.ts`: 18 pass, 0 fail.

### API 계층

**Red** — `bun test ./server/tests/status.api.test.ts` (라우트가 없어 U1의 `/api` 404 처리가 응답)

```
error: expect(received).toBe(expected)
Expected: 409
Received: 404
(fail) C4 다섯 가지 거부와 같은 상태 (FR6.2), 거부 뒤 상태 그대로 > 완료 주문 변경 COMPLETED → PREPARING → 409 INVALID_STATUS_TRANSITION [6.06ms]
error: expect(received).toBe(expected)
Expected: "ORDER_NOT_FOUND"
Received: "INVALID_REQUEST"
(fail) C4 다섯 가지 거부와 같은 상태 (FR6.2), 거부 뒤 상태 그대로 > 없는 주문 → 404 ORDER_NOT_FOUND, 다른 주문은 그대로 [7.12ms]
error: expect(received).toBe(expected)
Expected: 400
Received: 404
(fail) C4 형태 오류 → 400 INVALID_REQUEST (BR13.1, BR13.2) > status 없음 [4.90ms]
(pass) C4 형태 오류 → 400 INVALID_REQUEST (BR13.1, BR13.2) > JSON이 아닌 본문 [5.25ms]
error: expect(received).toBe(expected)
Expected: 500
Received: 404
(fail) C4 오류 처리 (BR9.1) > 저장소 findOrder가 예외를 던지면 500 INTERNAL_ERROR이고 내부 내용을 숨긴다 [5.94ms]
...
 1 pass
 22 fail
Ran 23 tests across 1 file. [329.00ms]
```

Red에서 통과한 1개("JSON이 아닌 본문")는 U1의 JSON 해석 오류 처리가 라우트와 관계없이 이미 400 `INVALID_REQUEST`를 돌려주기 때문이다. 이 테스트는 C4에서도 그 동작이 유지되는지 지키는 회귀 테스트로 남겼다.

**Green** — `server/src/statusChange.ts`와 C4 라우트를 더한 뒤 같은 명령: 23 pass, 0 fail.

**Refactor** — 라우트의 존재·변경 확인을 `changeOrderStatus`로 묶은 뒤 `bun test ./server/tests/repository.test.ts ./server/tests/api.test.ts ./server/tests/status.repository.test.ts ./server/tests/status.api.test.ts`: 63 pass, 0 fail.

### 화면

팀 관행에 따라 Red와 Green 단계 없이 설계대로 만들었다.

## 테스트 결과

- 전체: `bun test ./server/tests/repository.test.ts ./server/tests/api.test.ts ./server/tests/status.repository.test.ts ./server/tests/status.api.test.ts ./web/tests/cart.test.ts` → **101 pass, 0 fail**, 255 expect() calls, 5 files. (U1·U2 기존 71개 + U3 새 30개)
- `web/`에서 `bun run build`(`vite build`) → 성공, 36 modules transformed, `dist/assets/index-CT5UnyR6.js` 268.20 kB.
- 추가 확인: 설치되어 있던 `web/node_modules/.bin/tsc.exe --noEmit`로 `web/tsconfig.json`, `server/tsconfig.json` 타입 검사 → 둘 다 오류 없음(exit 0). 두 설정 모두 `noEmit`이라 파일을 만들지 않는다.
- 테스트 실행 중 보이는 `지우기 실패` 등의 오류 출력은 U2 `cart.test.ts`가 일부러 던지는 예외의 로그이며 실패가 아니다.

## 작성했지만 실행하지 않은 테스트

없음. 화면의 로컬 실행 확인(`unit-test-instructions.md`의 로컬 실행 확인 1~7, 탭 두 개 409 거부 안내, 서버를 끈 채 누르기)은 자동 테스트가 아니며 이 단계에서 실행하지 않았다. Build and Test의 로컬 실행 확인에서 한다.

## 계획과 달라진 점

- API 테스트에 경로 `-1` 사례를 더했다. 계획 5단계 목록에는 없지만 리뷰 지적 2의 거부 목록에 있는 값이다.
- API 테스트에 "확인 뒤 상태가 바뀌어 조건부 변경이 아무것도 바꾸지 못하면 409" 테스트를 더했다(저장소 `updateOrderStatus`가 `null`을 돌려주도록 바꾼 앱). 계획 6단계의 "`null`이면 409" 분기를 확인하기 위함이다.
- 저장소 테스트에 "다른 주문의 상태는 바꾸지 않는다"를 더했다.
- 계획에 없는 타입 검사(`tsc --noEmit`)를 이미 설치된 도구로 한 번 실행했다. 새로 설치한 것은 없다.
- 그 밖의 단계, 파일, 함수 모양은 계획대로다.
