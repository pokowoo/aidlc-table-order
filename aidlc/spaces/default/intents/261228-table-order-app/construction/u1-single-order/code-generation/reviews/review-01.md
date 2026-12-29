## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 브리프에 `Date for this review:` 줄이 없어 적지 않음
**Iteration:** 1
**Verdict Dictated:** no

### 검토 범위와 결론

자문 리뷰(advisory) 1회차다. 승인된 코드 생성 계획, `code-summary.md`, `unit-test-instructions.md`, `traceability.json`, `source-manifest.json`과 거기 적힌 `server/`, `web/` 소스 전부를 Functional Design(`entities.md`, `rules.md`, `functional-spec.md`, `frontend-components.md`), 계약 `contract-summary.md`(C1~C3, 오류 코드 표와 경계), `requirements.md`에 대어 보았다.

계약 준수는 확인됐다. C1은 200 `{ menus }`, C2는 201 `{ order }`와 400 오류, C3은 200 `{ orders }`로 답하고, 모든 오류 본문은 `{ error: { code, message } }`이다. 검증 순서는 `server/src/orderValidation.ts`에서 BR2.1 → BR2.2 → BR2.3 → BR2.4 → BR2.6 → BR2.5로, 계약 오류 코드 표 순서(`INVALID_QUANTITY`가 `MENU_NOT_FOUND`보다 앞)와 맞는다. 경계 규칙(`"3"` 문자열은 `INVALID_REQUEST`, `1.5`는 `INVALID_TABLE_NUMBER`)도 코드와 테스트 모두 계약대로다.

계획에 적힌 Functional Design 리뷰 지적 4건은 모두 코드에 들어갔다.
1. 검증 순서: `orderValidation.ts`에서 합 99 초과 검사가 메뉴 존재 검사보다 먼저 있고, `api.test.ts`의 "합 99 초과와 없는 메뉴가 함께 있음" 테스트가 `INVALID_QUANTITY`를 확인한다.
2. JSON이 아닌 본문은 `app.ts` `handleError`의 `entity.parse.failed` 분기가 400 `INVALID_REQUEST`로 바꾸고, 없는 `/api` 경로는 마지막 `app.use("/api", ...)`가 404와 계약 본문으로 답한다.
3. 주문 시각은 `createApp({ repository, now })`의 `now()`로 정해 밀리초로 저장하고, `toOrderResponse`가 `toISOString()`으로 바꾼다. 테스트는 시계를 고정한다.
4. `AdminPage.tsx`는 실패 시 `orders`를 비우고 `loadState`가 `failed`일 때 실패 안내만 그린다. 빈 목록 안내는 `loaded` 상태에서만 나온다.

트랜잭션 저장(`repository.ts`의 `db.transaction`), 정렬(`ORDER BY ordered_at, table_number, order_id`, 항목은 `order_item_id` 순), 500 `INTERNAL_ERROR`에서 내부 내용 숨김과 서버 로그 남기기도 코드와 테스트로 확인했다. 직접 실행한 `bun test` 결과는 code-summary의 33개 통과 기록과 같다.

U2와 U3이 이어 만들 자리도 막혀 있지 않다. U2는 C1과 C2를 그대로 쓰고, 담기 버튼은 `MenuRow`의 props에, 바로 주문 뒤 장바구니 비우기는 `GuestPage.tsx`의 `handleOrder` 성공 분기에 붙일 수 있다. U3은 `createRepository`에 상태 변경 함수를 더하고 `app.ts`에 C4 라우트를 더하면 되며, `ErrorCode`에 `INVALID_STATUS`, `ORDER_NOT_FOUND`, `INVALID_STATUS_TRANSITION`이 이미 있다. 이때 C4 라우트는 없는 `/api` 경로를 처리하는 마지막 `app.use("/api", ...)`보다 앞에 넣어야 한다.

막는 문제는 없고, 아래 Minor 지적만 남는다.

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | server/src/index.ts > app.listen 콜백 | Express 5의 `app.listen`은 시작 실패(예: 포트 3000을 이미 쓰는 중)를 같은 콜백에 오류 인자로 넘긴다(`server/node_modules/express/lib/application.js` 603행 `server.once('error', done)`). 지금 콜백은 그 인자를 보지 않아서, 포트가 막혀도 "요청을 받습니다"를 찍고 아무 오류 없이 끝난다. Build and Test의 로컬 실행 확인에서 원인을 찾기 어렵다. | 콜백에서 오류 인자를 받아, 있으면 `console.error`로 남기고 0이 아닌 종료 코드로 끝내도록 바꾼다. | New |
| R-02 | Minor | server/src/app.ts > handleError | `express.json()`이 던지는 요청 쪽 오류 가운데 `entity.parse.failed`만 400으로 바꾼다. 본문이 기본 한도 100kb를 넘을 때(`entity.too.large`, 413)나 지원하지 않는 문자 인코딩일 때(415)는 500 `INTERNAL_ERROR`가 되고 서버 오류로 기록된다. 계약은 500을 서버에서 예상하지 못한 오류에만 쓴다. | body-parser 오류처럼 `status`가 4xx인 오류는 400 `INVALID_REQUEST`(또는 그 상태 코드와 계약 본문)로 답하게 하고, 테스트 하나를 더한다. | New |
| R-03 | Minor | server/tests/api.test.ts > C2 오류 cases 표 | 계약 경계와 BR2.1, BR2.4 가운데 테스트가 없는 경우가 있다. 수량이 정수가 아닌 경우(`quantity: 1.5`는 `INVALID_QUANTITY`), 항목이 객체가 아니거나 `menuId`가 없는 경우, 최상위 본문이 배열인 경우가 없다. 검증 순서 테스트도 BR2.6과 BR2.5 한 쌍뿐인데, `unit-test-instructions.md`는 "검증 순서"를 테스트한다고 적었다. 코드는 지금 맞게 동작하지만, U2가 C2를 그대로 믿고 쓰므로 회귀를 막을 테스트가 약하다. | cases 표에 `quantity 1.5`, `items: [5]`, `menuId 없음`, 본문 `[]` 줄을 더하고, 다른 순서 쌍(예: `tableNumber 0`과 `items []`가 함께면 `INVALID_TABLE_NUMBER`) 하나를 더한다. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261228-table-order-app/construction/u1-single-order/code-generation/traceability.json > coverage BR2.7, BR3.4, BR3.3 | BR2.7과 BR3.4의 target이 구현이 아닌 테스트 파일(`server/tests/api.test.ts`)이다. 실제로 검증 순서를 구현한 곳은 `server/src/orderValidation.ts`이고, 요청마다 새 주문을 만드는 곳은 `server/src/app.ts`의 C2 라우트다. BR3.3의 target은 `repository.ts`인데, 상태 `RECEIVED`와 `orderedAt = now()`를 정하는 곳은 `app.ts`이고 `repository.ts`는 한 번에 저장하는 부분만 맡는다. | BR2.7은 `server/src/orderValidation.ts`, BR3.4는 `server/src/app.ts`로 바꾸고, BR3.3은 `server/src/app.ts`와 `server/src/repository.ts` 두 곳을 적는다. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261228-table-order-app/construction/u1-single-order/functional-design/rules.md > BR2.7 logic, functional-spec.md > 흐름 3 단계 2 | 설계 문서는 아직 BR2.5 → BR2.6 순서를 적고 있다. 코드와 계획은 리뷰 지적 1에 따라 계약 표 순서인 BR2.6 → BR2.5를 쓴다. 코드는 계약을 따르므로 맞지만, U2나 U3 작업자가 `rules.md`를 기준으로 읽으면 서로 다른 순서를 보게 된다. | `rules.md`의 BR2.7 logic과 `functional-spec.md` 흐름 3의 순서를 BR2.1 → BR2.2 → BR2.3 → BR2.4 → BR2.6 → BR2.5로 고치거나, `code-summary.md`에 설계 문서와 다른 점으로 적는다. | New |
| R-06 | Minor | aidlc/spaces/default/intents/261228-table-order-app/construction/u1-single-order/code-generation/code-summary.md > TDD 기록 | 두 계층의 Red 기록은 모두 "Cannot find module" 하나로 실패한 출력이다. 테스트 파일을 먼저 쓰고 실패를 확인한 순서는 보이지만, 각 테스트가 기대한 이유로 실패했는지는 보이지 않는다. 팀 관행(TDD)을 어긴 것은 아니며 기록의 강도 문제다. | 다음 Unit부터 Red 단계에서 빈 함수나 타입만 둔 상태로 한 번 더 실행해 단정(assert) 실패 출력을 남기거나, 지금 기록이 모듈 없음 실패라는 점을 요약에 밝힌다. | New |
| R-07 | Minor | server/src/repository.ts > findMenusByIds | `db.query`는 SQL 문자열마다 준비된 문장을 캐시한다. menuId 개수에 따라 자리표시자 수가 달라지므로, 요청이 보내는 서로 다른 항목 수마다 캐시 항목이 하나씩 늘어난다. 본문 한도 100kb 때문에 상한은 있으나 요청이 정하는 크기다. | 이 함수에서는 캐시하지 않는 `db.prepare`를 쓰거나, 메뉴 3개를 한 번 읽어 Map으로 찾는다. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| `bun test ./server/tests/repository.test.ts ./server/tests/api.test.ts` (저장소 루트) | PASS: 33 pass, 0 fail, 101 expect() calls, 2 files | code-summary의 단계 11 결과와 같다. 저장소 11개, API 22개 |
| `git branch --show-current` | `main` | 계획 단계 1(브랜치 이름 바꾸기)이 반영됐다 |
| Express 5 `app.listen` 확인 (`server/node_modules/express/lib/application.js` 598~606행 읽기) | 콜백을 `error` 이벤트에도 건다 | 첫 번째 Minor 지적의 근거 |
| `bun run build` (`web/`) | 실행하지 않음 | 브리프가 빌드 실행을 막았다. code-summary의 빌드 성공 기록은 확인하지 못했다 |

### Summary

C1~C3의 상태 코드, 오류 본문, 검증 순서, 트랜잭션 저장, 정렬, 500 처리는 계약과 설계대로 구현됐고 테스트 33개가 실제로 통과한다. 리뷰 지적 4건도 모두 반영됐다. 남은 것은 시작 실패를 숨기는 `listen` 콜백, 413 같은 요청 쪽 오류의 500 처리, 일부 경계 테스트 누락, 추적표 target과 설계 문서의 순서 표기 같은 Minor 지적뿐이라 U2와 U3이 이 위에 이어 만들 수 있다.
