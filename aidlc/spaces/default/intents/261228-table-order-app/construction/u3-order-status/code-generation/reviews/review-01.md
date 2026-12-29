## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 브리프에 `Date for this review:` 줄이 없어 비워 둠
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261228-table-order-app/construction/u3-order-status/code-generation/traceability.json > coverage BR14.1 | BR14.1의 대상이 `web/src/components/OrderRow.tsx` 하나뿐이다. 버튼을 보여 주는 부분은 OrderRow에 있지만, 보내는 동안 모든 상태 버튼과 새로고침 버튼을 잠그는 `sending` 처리와 C4 호출은 `web/src/pages/AdminPage.tsx`에 있다. | BR14.1 대상에 `web/src/pages/AdminPage.tsx`를 함께 적는다. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261228-table-order-app/construction/u3-order-status/code-generation/traceability.json > coverage FR6.2 | FR6.2의 대상이 `server/src/statusChange.ts` 하나뿐이다. 다섯 가지 거부 중 404 `ORDER_NOT_FOUND`와 409 `INVALID_STATUS_TRANSITION`은 `server/src/app.ts`의 `changeOrderStatus`가 던진다. 요구사항이 "각 요청은 자동 테스트로 확인"을 통과 기준으로 두는데, 그 증거인 `server/tests/status.api.test.ts`도 대상에 없다. | FR6.2 대상에 `server/src/app.ts`와 `server/tests/status.api.test.ts`를 함께 적는다. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261228-table-order-app/construction/u3-order-status/code-generation/traceability.json > coverage BR9.1, BR6.1, BR6.2, BR5.3 | 네 줄이 `N/A`인데 이유 없이 `u1-single-order`만 적혀 있다. 실제로 U3는 이 규칙들을 따르고 확인한다: BR9.1은 `status.api.test.ts`의 500 테스트, BR5.3은 `web/src/api.ts`의 `updateOrderStatus`가 U1의 `request`를 그대로 씀, BR6.1은 완료 뒤 목록이 비면 빈 목록 안내, BR6.2는 성공 시 응답으로 그 줄만 바꿈. 읽는 사람은 왜 해당 없는지 알 수 없다. | 각 줄에 "U1 규칙, U3는 바꾸지 않고 그대로 따름" 같은 이유를 적거나, U3 파일을 대상으로 하는 `OK` 줄로 바꾼다. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261228-table-order-app/construction/u3-order-status/code-generation/unit-test-instructions.md > 로컬 실행 확인 (참고) | U3가 U1의 `AdminPage.tsx`와 `OrderRow.tsx`를 고쳤지만, 로컬 확인 목록에는 U3 흐름만 있고 U1 관리자 화면 동작(불러오는 중 표시, 서버를 끈 채 새로고침하면 "다시 시도해 주세요", 주문이 없을 때 "처리할 주문이 없습니다")을 다시 확인하는 항목이 없다. 화면 자동 테스트가 없고 저장소에 커밋이 하나도 없어 변경 전후를 비교할 기준도 없으므로, 이 확인이 U1 화면이 그대로인지 보는 유일한 방법이다. | 로컬 확인에 U1 관리자 화면 항목 두세 개를 더하거나, Build and Test의 로컬 확인 목록에 넣는다고 적는다. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261228-table-order-app/construction/u3-order-status/code-generation/code-summary.md > TDD 기록 > API 계층 | 500 `INTERNAL_ERROR` 테스트는 `findOrder`가 예외를 던지는 경우만 다룬다. 계약은 저장소 쓰기 실패를 500의 예로 드는데, `updateOrderStatus`가 예외를 던지는 경우는 테스트가 없다. 코드는 U1의 `handleError`로 500을 돌려주므로 동작 결함은 아니다. | 필요하면 `updateOrderStatus`가 예외를 던질 때 500이고 상태가 그대로인지 보는 테스트를 하나 더한다. 더하지 않아도 진행에는 지장이 없다. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| `bun test ./server/tests/repository.test.ts ./server/tests/api.test.ts ./server/tests/status.repository.test.ts ./server/tests/status.api.test.ts ./web/tests/cart.test.ts` (저장소 루트, 리뷰어가 직접 실행) | 101 pass, 0 fail, 255 expect() calls, 5 files | `code-summary.md`의 결과(101 pass)와 같다. U1 33개(저장소 11, API 22), U2 38개, U3 30개(저장소 7, API 23)가 모두 통과한다. `[cart] 읽기 실패` 등은 U2 테스트가 일부러 던지는 예외의 로그다. |
| `bun run build` (web) | 실행하지 않음 | 브리프가 빌드를 금지했다. 성공 여부는 `code-summary.md`의 기록(36 modules, 268.20 kB)만 있다. Build and Test에서 확인해야 한다. |
| git 기준선 비교 | 불가 | `main`에 커밋이 하나도 없어(`git log` 결과 "does not have any commits yet") U1 공유 파일의 변경 전후 diff를 볼 수 없다. U1 동작 유지는 코드 읽기와 U1 테스트 통과로만 확인했다. |

**C4 적합성과 검증 순서 (확인 결과)**

- `server/src/statusChange.ts`의 `validateStatusChange`는 BR13.1 주문 번호(`^[1-9][0-9]*$`와 `Number.isSafeInteger`) → BR13.2 본문 객체와 status 문자열·빈 값 → BR13.3 세 상태 값 순서로 검사하고 처음 걸린 오류 하나만 돌려준다. 계약 오류 코드 표의 순서(`INVALID_REQUEST` → `INVALID_STATUS` → `ORDER_NOT_FOUND` → `INVALID_STATUS_TRANSITION`)와 같다.
- `server/src/app.ts`의 `changeOrderStatus`는 BR13.4 `findOrder`(404) → BR13.5 `canTransition`(409) → BR13.6 `updateOrderStatus(orderId, current.status, status)`(바뀐 행 0이면 409) 순서다. 200 응답은 `{ order: toOrderResponse(order) }`로 C2·C3와 같은 Order 모양(ISO `orderedAt`, 항목 포함)이다.
- JSON이 아닌 본문은 `express.json`이 라우트보다 먼저 400 `INVALID_REQUEST`로 돌려준다. 경로 오류와 같은 코드이므로 순서와 어긋나지 않는다. Express 5에서 본문이 없으면 `req.body`가 `undefined`가 되는데 `isPlainObject`가 이를 400 `INVALID_REQUEST`로 막는다.
- C4 라우트는 C3 뒤, 마지막 `/api` 404 처리 앞에 있다.

**계획의 리뷰 지적 다섯 가지 반영 (확인 결과)**

1. 검증 순서 테스트 세 개가 `status.api.test.ts`의 "C4 검증 순서" 묶음에 있고 통과한다.
2. 경로 `abc`, `0`, `007`, `1.5`, `-1`, `99999999999999999999` 모두 400 `INVALID_REQUEST` 테스트가 있다.
3. 저장소 `findOrder`(없으면 `null`), `updateOrderStatus(orderId, from, to)`(바뀐 행이 없으면 `null`), `validateStatusChange`, `canTransition` 모양이 계획과 같다.
4. `unit-test-instructions.md` 로컬 확인 6(탭 두 개 409)과 7(서버 끈 채 누르기)이 있다.
5. `nextStatus`, `nextStatusLabel`은 `web/src/format.ts`에, 실패 안내는 새로고침 버튼 아래·목록 위의 StatusMessage에, 버튼 `data-testid`는 `order-row-next-status-button`이다.

**U1·U2 동작 유지**

- `repository.ts`: 기존 함수는 그대로이고 `listOpenOrders`가 `withItems`를 쓰도록만 바뀌었다. U1 저장소 테스트 11개가 통과한다.
- `app.ts`: C1~C3, `handleError`, 없는 `/api` 404 처리는 그대로다. U1 API 테스트 22개가 통과한다.
- `web/src/api.ts`: 기존 세 함수와 `request`는 그대로이고 `updateOrderStatus`만 더해졌다.
- `OrderRow.tsx`: 새 입력 `disabled`, `onNextStatus`는 선택 값이라 U1 표시가 그대로다. `AdminPage.tsx`의 불러오기·실패·빈 목록 처리도 그대로이며, 새로고침 잠금 조건에 `sending`만 더해졌다.

**TDD 증거**

- 저장소 계층 Red(7 fail, `is not a function`)와 API 계층 Red(1 pass, 22 fail, 라우트가 없어 U1의 404 응답)의 출력이 `code-summary.md`에 있고, 실패 이유가 구현 전 상태와 맞는다. Red에서 통과한 1개("JSON이 아닌 본문")의 이유도 설명되어 있다. 화면은 팀 관행대로 자동 테스트 없이 빌드와 로컬 확인으로 둔다.

**Build and Test 준비**

- 세 Unit 테스트를 함께 실행하는 명령이 `unit-test-instructions.md`에 있고 실제로 101개가 통과한다. `server/package.json`의 `start`(`bun src/index.ts`)와 `web/vite.config.ts`의 `/api` 프록시(3000번)가 로컬 확인 절차와 맞는다. 남은 확인은 `vite build` 재실행과 로컬 실행 확인이다.

### Summary

C4 검증 순서, 조건부 변경, 다섯 가지 거부의 자동 테스트, 계획의 리뷰 지적 다섯 가지가 모두 코드와 테스트에 들어 있고 전체 101개 테스트가 통과하며, U1·U2 동작도 유지된다. 남은 지적은 추적표 대상과 N/A 이유 보완, U1 관리자 화면의 로컬 재확인 항목, 쓰기 실패 500 테스트로 모두 Minor라 Build and Test로 넘어갈 수 있다.
