## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 브리프에 `Date for this review:` 줄이 없어 날짜를 적지 않음
**Iteration:** 1
**Verdict Dictated:** no

### 검토 범위와 결론

자문(advisory) 검토 1회차다. `functional-spec.md`, `rules.md`(BR10.1~BR12.1), `entities.md`, `frontend-components.md`, `traceability.json`을 요구사항 FR3.6, FR4.1~FR4.8의 통과 기준, 계약 C2와 C5, `unit-of-work.md`와 `unit-of-work-story-map.md`의 U2 행, `components.md`, U1 설계와 U1 코드(`web/src/pages/GuestPage.tsx`, `web/src/components/MenuRow.tsx`, `web/src/api.ts`, 참고로 `web/src/lastTable.ts`, `web/src/main.tsx`, `web/package.json`)에 맞춰 보았다.

요구사항 9개(FR3.6, FR4.1~FR4.8)는 모두 규칙에 연결되어 있고, 99 상한, 1에서 −, 99에서 +, 저장 값이 틀리면 빈 장바구니, 빈 장바구니 알림, 실패 시 유지, 바로 주문 뒤 비우기가 모두 규칙과 흐름에 적혀 있다. C2 요청 모양(`{ tableNumber, items: [{ menuId, quantity }] }`)과 C5 키와 값 모양(`tableOrder.cart.<tableNumber>`, `{ lines: [{ menuId, name, price, quantity }] }`)도 어긋나지 않는다. 서버 변경이 없다는 점도 Contract Design Q4와 맞다.

Code Generation이 추측해야 하는 곳은 두 군데다. 하나는 보내는 중에 무엇을 잠그는지이고, 다른 하나는 `bun test`에 브라우저 저장소가 없는데 장바구니 저장 함수를 어떻게 테스트하는지이다. 둘 다 고치는 양은 작다.

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261228-table-order-app/construction/u2-cart-order/functional-design/rules.md > BR11.2 logic, functional-spec.md > 흐름 4 3단계, frontend-components.md > GuestPage 행 | 보내는 중에 무엇을 잠그는지가 빠져 있다. 지금 U1 코드는 누른 메뉴의 주문 버튼만 잠근다(`GuestPage.tsx`의 `disabled={sendingMenuId === menu.menuId}`, `handleOrder` 첫 줄의 `sendingMenuId !== null` 검사). 설계는 "보내는 중 여부(공통)"라고만 하고, (1) 바로 주문을 보내는 동안 장바구니 주문 버튼도 잠그는지, (2) 담기 버튼, 수량 고르기, 장바구니 줄의 − / + / X도 잠그는지 정하지 않았다. 잠그지 않으면 장바구니 주문을 보내는 동안 손님이 메뉴를 하나 더 담을 수 있고, 성공(BR11.3)하면 장바구니를 통째로 비우므로 주문되지 않은 그 메뉴가 사라진다. | GuestPage의 `sendingMenuId`를 바로 주문과 장바구니 주문이 함께 쓰는 하나의 `sending` 값으로 바꾼다고 적는다. 그 값이 켜져 있는 동안 모든 메뉴 줄의 바로 주문 버튼, 담기 버튼, 수량 고르기, 장바구니 주문 버튼, 장바구니 줄의 − / + / X를 모두 잠그고, 두 처리 함수가 맨 앞에서 그 값을 확인해 바로 끝낸다고 BR11.2와 흐름 4, 흐름 5에 적는다. 잠그지 않기로 한다면, 성공했을 때 보낸 줄만 빼는 규칙을 대신 적는다. MenuRow의 `비활성 여부`가 담기와 수량 고르기에도 걸리는지도 표에 적는다. | New |
| R-02 | Major | aidlc/spaces/default/intents/261228-table-order-app/construction/u2-cart-order/functional-design/frontend-components.md > cart 모듈 행, functional-spec.md > 테스트 범위 | cart 모듈을 "순수 함수"라고 하면서 `loadCart(tableNumber)`, `saveCart`, `clearCart`가 브라우저 저장소를 직접 쓰는 모양으로 적혀 있다. 이 컴퓨터의 Bun 1.5.0에서 `typeof localStorage`는 `undefined`이고, 팀은 화면 테스트 도구를 들이지 않기로 했으므로(team.md Testing Posture), 이 모양 그대로 만들면 테스트 범위에 적은 "저장 값 읽기(정상, 없음, JSON 아님, 모양 틀림)"와 "테이블별 키 분리"를 `bun test`로 돌릴 수 없다. 또 `web/package.json`에는 test 스크립트가 없고 지금 테스트는 `server/tests/`에만 있어, 장바구니 테스트 파일을 어디에 두고 어떤 명령으로 돌리는지도 정해져 있지 않다. | 저장소를 쓰는 부분을 둘로 나눈다고 적는다. 예: 저장 문자열을 받아 장바구니를 돌려주는 순수 함수 `parseCart(raw)`와 키를 만드는 `cartKey(tableNumber)`를 두고, `loadCart`와 `saveCart`는 `getItem`과 `setItem`을 가진 저장소 객체를 인자로 받게 한다(화면은 `localStorage`를 넘기고 테스트는 메모리 객체를 넘긴다). 테스트 파일 위치(예: `web/src/cart.test.ts` 또는 `web/tests/cart.test.ts`)와 실행 명령(예: `web` 폴더에서 `bun test`, 필요하면 `web/package.json`에 test 스크립트 추가)도 적는다. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261228-table-order-app/construction/u2-cart-order/functional-design/rules.md > BR10.6 logic | 저장 값이 틀렸는지 판단하는 목록이 "등"으로 끝나 열려 있다. 맨 바깥이 객체가 아님, `lines`가 배열이 아님, `name`이 문자열이 아님, `price`가 0 이상 정수가 아님, 같은 `menuId` 줄이 두 번 있음(entities.md의 "같은 menuId의 줄은 하나뿐" 위반) 같은 경우가 빈 장바구니인지 알 수 없고, 틀린 줄 하나만 버리는지 장바구니 전체를 버리는지도 명확히 적어 둘 필요가 있다. 또 `getItem`이나 `setItem` 자체가 예외를 던지는 경우(저장소를 막은 브라우저, 용량 초과)도 적혀 있지 않다. U1의 `lastTable.ts`는 이 경우를 try/catch로 막고 있다. | BR10.6에 검사 목록을 빠짐없이 적는다: 맨 바깥 객체, `lines` 배열, 줄마다 객체이고 `menuId` 1 이상 정수, `name` 문자열, `price` 0 이상 정수, `quantity` 1~99 정수, `menuId` 중복 없음. 하나라도 어긋나면 장바구니 전체를 빈 것으로 본다고 적는다(C5 "형식이 틀리면 빈 장바구니"와 같음). 읽기에서 예외가 나면 빈 장바구니, 쓰기에서 예외가 나면 오류를 기록하고 화면의 장바구니는 그대로 둔다고 적는다. 99를 넘는 저장 값(예: 150)은 99로 맞추지 않고 틀린 값으로 본다는 점도 한 줄 적어 둔다. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261228-table-order-app/construction/u2-cart-order/functional-design/functional-spec.md > 흐름 1, frontend-components.md > CartPanel 행 | 지금 U1 코드는 메뉴를 다 불러왔을 때만 메뉴 목록을 그린다(`loadState === "loaded"`). 메뉴를 불러오는 중이거나 실패했을 때 장바구니 영역을 보여 주는지, 그때 장바구니 주문을 할 수 있는지가 정해져 있지 않다. 또 저장된 줄의 `menuId`가 서버 메뉴에 없으면(서버 데이터를 지우고 다시 넣은 경우 등) 주문이 계속 `MENU_NOT_FOUND`로 실패하고 손님은 "다시 시도해 주세요"만 보게 된다. | 장바구니 영역은 메뉴 불러오기 상태와 관계없이 보여 주고 주문도 할 수 있다(또는 메뉴를 불러온 뒤에만 보여 준다) 중 하나를 흐름 1에 적는다. 메뉴 목록에 없는 줄은 그대로 두고 손님이 X로 뺀다고 받아들이는지 한 줄 적는다. 기본 메뉴 3개가 고정이라 위험은 작다. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261228-table-order-app/construction/u2-cart-order/functional-design/frontend-components.md > GuestPage 행 "열 때 장바구니 읽기, 바뀔 때마다 저장" | `web/src/main.tsx`가 `StrictMode`를 쓴다. 장바구니를 빈 목록으로 시작하고 "읽기" effect와 "저장" effect를 따로 두면, 개발 모드에서 effect가 두 번 돌 때 처음 저장 effect가 빈 목록을 써 버리고 두 번째 읽기 effect가 그 빈 목록을 읽어, 새로고침할 때마다 장바구니가 사라질 수 있다. FR4.8 확인을 로컬 개발 서버에서 하므로 그대로 드러난다. | 장바구니는 `useState`의 처음 값을 만드는 함수에서 한 번 읽고, 저장은 담기, − / +, X, 비우기 처리 함수 안에서 바로 한다고 적는다(또는 저장 effect가 읽기 전에 돌지 않게 한다고 적는다). | New |
| R-06 | Minor | aidlc/spaces/default/intents/261228-table-order-app/construction/u2-cart-order/functional-design/functional-spec.md > 테스트 범위 | 요구사항 통과 기준 가운데 테스트 목록에 이름이 없는 경우가 있다: FR4.6의 "스파게티 5개 줄에서 −를 한 번 누르면 4개, 총액 40,000원", FR4.1의 "수량 1로 두 번 담으면 한 줄 수량 2"와 "수량 3으로 담으면 수량 3", FR4.2의 "이미 99개인 메뉴를 다시 담으면 99 그대로". 지금 목록의 "같은 메뉴 합치기", "60+50이 99"로 대신할 수는 있지만 통과 기준과 1:1로 맞추면 TDD 테스트를 바로 쓸 수 있다. | 테스트 범위에 위 네 경우를 통과 기준 문장 그대로 테스트 이름으로 더한다. `toOrderItems`가 줄 순서를 지키고 `name`과 `price`를 빼는지도 한 줄 적는다. | New |
| R-07 | Minor | aidlc/spaces/default/intents/261228-table-order-app/construction/u2-cart-order/functional-design/traceability.json > reverse, functional-spec.md 첫 문단과 rules.md 첫 문단 "U2 행 10개" | `reverse`에는 이 단계가 새로 만들었는데 위로 이어지지 않는 것만 넣는데, U1이 만든 BR3.1, BR5.2, BR5.3, BR5.4가 들어 있다. 또 두 문서가 "U2 행 10개"라고 적었지만 `unit-of-work-story-map.md` 연결표의 U2 행은 FR3.6, FR4.1~FR4.8의 9개다(그 문서 52줄의 "U2 10행"이 잘못 센 것으로 보인다). 커버리지 자체는 9개 모두 맞다. | `reverse`에서 U1 규칙 네 줄을 빼고 빈 배열로 둔다. 두 문서의 "U2 행 10개"를 "U2 행 9개"로 고친다. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| 단계 정의에 적힌 검사 도구 | 브리프에 실행할 검사 도구가 없음 | 문서와 코드를 직접 맞춰 보았다 |
| `bun -e "console.log(typeof localStorage, Bun.version)"` | `undefined 1.5.0` | `bun test`에는 브라우저 저장소가 없다. 두 번째 Major의 근거 |
| `web/src/main.tsx` 검색 | `StrictMode` 사용 | 개발 모드에서 effect가 두 번 돈다. 다섯 번째 Minor의 근거 |
| traceability 손 확인 | upstream 9개 모두 OK, 대상 BR 모두 rules.md에 있음 | 요구사항 커버리지에 빈 곳 없음 |

### Summary

요구사항, C2, C5와는 모두 맞고 Code Generation이 대부분 그대로 만들 수 있다. 다만 보내는 중에 담기와 줄 바꾸기까지 잠그는지, 그리고 브라우저 저장소가 없는 `bun test`에서 장바구니 저장 함수를 어떻게 테스트하는지를 정해 두지 않으면 구현에서 추측이 생기고, 앞의 것은 주문되지 않은 메뉴가 장바구니에서 사라지는 결과로 이어질 수 있다.
