## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 브리프에 `Date for this review:` 줄이 없어 적지 않음
**Iteration:** 1
**Verdict Dictated:** no

**검토 범위**: 승인된 `code-generation-plan.md`(7단계 모두 완료), `unit-test-instructions.md`, `code-summary.md`, `traceability.json`, `source-manifest.json`과 매니페스트의 소스 8개(`web/src/cart.ts`, `web/src/components/CartLineRow.tsx`, `CartPanel.tsx`, `MenuRow.tsx`, `QuantityPicker.tsx`, `web/src/pages/GuestPage.tsx`, `web/src/styles.css`, `web/tests/cart.test.ts`). 기준 문서는 U2 Functional Design(`entities.md`, `rules.md` BR10.1~BR12.1, `functional-spec.md`, `frontend-components.md`), `contract-summary.md`의 C2와 C5, `requirements.md`의 FR3.6과 FR4.1~FR4.8이다. 같은 파일을 쓰는 `web/src/api.ts`, `web/src/lastTable.ts`, `web/src/types.ts`도 연결 확인을 위해 읽었다. 이 리뷰는 판단을 돕는 advisory 리뷰다.

**계획의 리뷰 지적 반영 확인**

- 보내는 중 잠금 하나: `GuestPage.tsx`의 `sending` 상태 하나가 `MenuRow`(바로 주문 버튼, `QuantityPicker`, 담기 버튼)와 `CartPanel`(− / + / X 버튼, 장바구니 주문 버튼)의 `disabled`로 함께 내려가고, `handleOrder`, `handleCartOrder`, `handleAdd`, `handleIncrease`, `handleDecrease`, `handleRemove`가 모두 `if (sending) return`으로 시작한다. `apiClient.createOrder`는 네트워크 오류까지 `{ ok: false }`로 돌려주고 예외를 던지지 않으므로(`api.ts` `request`), `sendOrder` 끝의 `setSending(false)`가 항상 실행되어 잠금이 풀리지 않는 경우가 없다. 보내는 동안 장바구니를 바꿀 수 없으니 성공 뒤 `updateCart(emptyCart())`가 보내지 않은 줄을 지우는 일도 없다. 반영됨.
- 저장소 주입: `loadCart`, `saveCart`, `clearCart`가 `CartStorage`를 인자로 받고, 화면은 `window.localStorage`를 호출 때 읽는 `browserStorage`를 넘긴다. 저장소가 막힌 브라우저에서 `window.localStorage` 접근 자체가 던지는 예외도 `loadCart`, `saveCart`의 try 안에서 잡힌다. 계획과 달라진 점 1로 기록되어 있고 근거가 맞다. 반영됨.
- 저장 값 전체 검사: `parseCart`가 계획의 열 가지 조건(값 없음, JSON 아님, 최상위 객체 아님과 배열, `lines` 배열 아님, 줄 객체 아님, `menuId` 1 이상 정수 아님, `name` 문자열 아님, `price` 0 이상 정수 아님, `quantity` 1~99 정수 아님, 같은 `menuId` 두 줄)을 모두 검사하고, 하나라도 틀리면 장바구니 전체를 버린다. 테스트 16가지와 "틀린 줄 하나가 섞인 경우"가 이를 확인한다. 반영됨.
- 메뉴를 못 불러와도 장바구니 표시: `CartPanel`은 `loadState`와 관계없이 그려지고, 장바구니 주문도 메뉴 목록 없이 동작한다. 반영됨.
- StrictMode에서 안전한 읽기와 저장: 읽기는 `useState(() => loadCart(...))` 처음 값 함수에서만, 저장은 `updateCart` 안에서만 한다. 읽기와 저장 effect가 없으므로 개발 모드에서 effect가 두 번 돌아 빈 값으로 덮어쓰는 문제가 없다. 처음 값 함수가 두 번 불려도 읽기뿐이라 결과가 같다. `GuestOrdering`이 `key={tableNumber}`로 테이블마다 다시 만들어지므로 테이블을 바꾸면 그 테이블의 장바구니를 읽는다. 반영됨.

**C5 적합성**

- 키 `cartKey(n)`은 `tableOrder.cart.<n>`이고, 값은 `JSON.stringify({ lines })`로 C5 모양(`menuId`, `name`, `price`, `quantity`) 그대로다. 저장 값 검사는 C5보다 조금 엄격하다(`menuId` 1 이상, `price` 0 이상). 이는 `entities.md`와 맞고, 앱이 쓰는 값은 모두 통과한다.
- C5 규칙 "주문 성공 뒤 그 테이블의 키를 비움"은 `{ lines: [] }`를 저장하는 방식으로 지켜진다. BR11.3이 "빈 목록으로 저장한다"고 정했으므로 설계와 맞다. 키를 지우는 `clearCart`는 테스트만 되고 화면에서는 쓰지 않는다는 점이 `code-summary.md`에 적혀 있다.
- C2는 바꾸지 않았다. 장바구니 주문은 `toOrderItems`로 `{ menuId, quantity }`만 줄 순서대로 보낸다(BR11.2). 가격과 총액은 보내지 않는다.

**요구사항 통과 기준**

| 요구사항 | 확인 방법 | 판단 |
|---|---|---|
| FR4.1 (1을 두 번 담으면 2, 3을 담으면 3, 60에 50을 담으면 99) | `cart.test.ts` 담기 테스트 | 충족 |
| FR4.2 (화면 범위 1~99, 99에 다시 담아도 99) | `QuantityPicker`가 1~99만 제공, −와 +는 `clampQuantity`, 테스트 "99개에 다시 담아도 99개". API 쪽 0과 100 거부는 U1 테스트 | 충족 |
| FR4.3 (총액 50,000원) | 금액 테스트, `CartPanel`이 `cartTotal`과 줄 금액 표시 | 충족 |
| FR4.4 (항목 2줄 주문 하나, 빈 장바구니 알림과 요청 없음) | `handleCartOrder`의 `window.alert` 뒤 `return`, C2 한 번 호출. 서버 저장은 U1 테스트 | 코드 충족, 화면은 Build and Test에서 확인 |
| FR4.5 (성공 뒤 비어 있음) | `sendOrder` 성공 시 `updateCart(emptyCart())` | 코드 충족 |
| FR4.6 (X 뒤 20,000원, 5에서 −는 4와 40,000원, 1에서 −는 1) | − / +와 X 테스트, `CartLineRow` 버튼 | 충족 |
| FR4.7 (서버가 꺼져도 안내와 장바구니 유지) | 실패 시 `updateCart`를 부르지 않고 "다시 시도해 주세요" | 코드 충족, 로컬 확인 단계 없음(아래 지적) |
| FR4.8 (새로고침 뒤 유지, 테이블 4는 빈 장바구니) | 테이블별 저장 테스트, 처음 값 함수에서 읽기 | 충족 |
| FR3.6 (리조또 2개가 있을 때 스파게티 바로 주문 뒤 장바구니 비움) | `handleOrder`가 `[{ menuId, quantity: 1 }]`만 보내고 성공 뒤 비움 | 코드 충족, 화면은 Build and Test에서 확인 |

**U1 동작 유지**

- `GuestPage.tsx`: 잘못된 테이블 번호 안내(BR5.1), `writeLastTable`(BR7.1), 메뉴 불러오기와 취소 처리, 실패 시 "다시 시도해 주세요"와 다시 시도 버튼, 바로 주문의 항목 하나와 수량 1(BR5.2), 성공과 실패 안내(BR5.4, BR5.3)가 그대로 있다. 바뀐 점은 U1의 `sendingMenuId`(그 줄만 잠금)가 `sending` 하나(모두 잠금)로 바뀐 것이며, Functional Design 리뷰 지적 1에 따른 의도된 변경이다.
- `MenuRow.tsx`: 이름, 가격, "주문" 버튼과 `data-testid="menu-row-order-button"`이 그대로이고, 새 입력 `onAdd`는 유일한 사용처인 `GuestPage`가 넘긴다.
- `styles.css`: 기존 규칙은 그대로이고 새 클래스만 끝에 더했다. `CartPanel`이 쓰는 `.empty-notice`는 U1 관리자 화면과 같은 기존 규칙이며 바꾸지 않았다.

**U3(관리자 상태 변경)에 대한 영향**: U2는 `server/`, `AdminPage.tsx`, `OrderRow.tsx`, `api.ts`, `types.ts`를 바꾸지 않았고, 주문 데이터 모양도 그대로다. 새 CSS 클래스는 `cart-`, `quantity-picker` 접두어라 관리자 화면 클래스와 겹치지 않는다. U3을 깨는 변경은 찾지 못했다.

**TDD 기록**: Red는 `../src/cart` 모듈이 없어 실패한 출력, Green과 Refactor는 38개 통과 출력이 `code-summary.md`에 있다. 모듈이 없을 때의 실패는 단언 실패가 아니지만, 계획 2단계가 이를 Red로 정했고 팀 관행(`bun test`로 실패 확인 뒤 구현)과 맞는다. 화면은 팀 관행대로 자동 테스트 없이 `vite build`와 `tsc --noEmit`으로 확인했다고 적혀 있다. 이 리뷰에서는 빌드를 다시 돌리지 않았다.

**추적표**: 코드 생성 추적표의 모든 OK 대상은 실제 있는 파일 경로이고, 각 규칙이 그 파일에 구현되어 있음을 확인했다. 아래 Minor 지적 하나가 있다.

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261228-table-order-app/construction/u2-cart-order/code-generation/traceability.json > coverage의 BR5.2, BR5.3, BR5.4, BR3.1 줄 | 네 규칙이 N/A인데 대상 칸에 Unit 이름 `u1-single-order`만 있고 왜 해당 없는지 이유가 없다. Functional Design 추적표는 "U1 rule, referenced only"라고 이유를 적었다. 게다가 BR5.2(바로 주문은 하나, 수량 1), BR5.3(실패 판단), BR5.4(성공 안내)는 이 Unit이 고친 `GuestPage.tsx`의 `handleOrder`와 `sendOrder`에서 실제로 쓰이고 지켜지고 있어 N/A라는 표시가 사실과 어긋난다 | BR5.2, BR5.3, BR5.4는 OK와 대상 `web/src/pages/GuestPage.tsx`로 바꾸거나, N/A로 두려면 "U1 규칙, U2는 바꾸지 않고 그대로 씀"처럼 이유를 대상 칸에 적는다. BR3.1은 "서버 총액 계산, U1 규칙, 참조만"처럼 이유를 적는다 | New |
| R-02 | Minor | aidlc/spaces/default/intents/261228-table-order-app/construction/u2-cart-order/code-generation/unit-test-instructions.md > 로컬 실행 확인 (참고) | 화면은 자동 테스트가 없어서 이 목록이 화면 쪽 통과 기준을 확인하는 유일한 계획인데, FR4.7(API 서버를 끈 채 장바구니 주문 시 안내가 보이고 항목과 수량이 그대로 남음), FR4.6의 화면 동작(X, −, + 버튼과 총액 다시 계산), 메뉴를 못 불러왔을 때도 장바구니가 보이고 주문되는지(리뷰 지적 4)가 빠져 있다 | 확인 단계를 더한다. 예: 서버를 끈 채 장바구니 주문, 안내와 장바구니 유지 확인. 스파게티 2와 스테이크 1에서 스테이크 X, 20,000원 확인. 스파게티 5에서 −, 40,000원 확인. 서버를 끈 채 화면을 열어 저장된 장바구니가 보이는지 확인 | New |
| R-03 | Minor | aidlc/spaces/default/intents/261228-table-order-app/construction/u2-cart-order/code-generation/code-summary.md > 계획과 달라진 점 2, 그리고 web/tests/cart.test.ts > 담기 묶음 | Refactor 단계에서 `addLine`이 새 줄의 수량도 1~99로 맞추도록 동작을 더했지만, 이 동작을 확인하는 테스트가 없다. TDD에서 Refactor는 동작을 바꾸지 않아야 하고, 더한 동작은 테스트가 받쳐야 한다. 또 저장 값 검사의 "`price`가 정수가 아님"(예: 1.5) 경우도 테스트 목록에 없다 | 빈 장바구니에 수량 150을 담으면 99, 0을 담으면 1이 되는 테스트와, `price` 1.5인 저장 값이 빈 장바구니가 되는 테스트를 더하고 `bun test ./web/tests/cart.test.ts`로 통과를 확인한다 | New |
| R-04 | Minor | web/tests/cart.test.ts > 테스트 "FR4.2: 스파게티 60개에 50개를 더 담으면 99개" | 60에 50을 담으면 99가 되는 것은 FR4.1의 통과 기준인데 테스트 이름에는 FR4.2로 적혀 있어, 테스트 이름으로 통과 기준을 찾을 때 헷갈린다(계획 2단계도 이 항목을 FR4.1로 적었다) | 테스트 이름의 요구사항 번호를 FR4.1로 고친다 | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| bun test ./web/tests/cart.test.ts (저장소 루트) | PASS: 38 pass, 0 fail, 50 expect() calls | `code-summary.md`의 Green과 Refactor 결과와 같다 |
| bun test ./web/tests/cart.test.ts ./server/tests/repository.test.ts ./server/tests/api.test.ts | PASS: 71 pass, 0 fail, 3 files | U1 테스트(11개, 22개)가 계속 통과한다. 기존 테스트 통과 유지 조건 충족 |
| vite build, tsc --noEmit | 실행하지 않음 | 브리프가 빌드 실행을 금지했다. `code-summary.md`의 기록(빌드 성공, 타입 검사 종료 코드 0)을 그대로 읽었다 |

### Summary

계획의 리뷰 지적 다섯 가지(보내는 중 잠금 하나, 저장소 주입, 저장 값 전체 검사, 메뉴 실패 때 장바구니 표시, StrictMode에서 안전한 읽기와 저장)가 모두 코드에 반영되었고, C5와 C2를 지키며, U1 동작과 U3 쪽 파일을 깨지 않는다. 남은 지적은 추적표 N/A 이유, 화면 로컬 확인 목록의 빠진 단계, Refactor에서 더한 동작의 테스트, 테스트 이름 번호로 모두 Minor다.
