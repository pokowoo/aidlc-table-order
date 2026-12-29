# 코드 생성 계획 — U2 u2-cart-order

## Summary

- Builds: 화면(`web/`)의 장바구니 모듈 `web/src/cart.ts`(담기, − / +, X, 금액, 주문 항목 만들기, 테이블별 저장), 손님 화면의 수량 고르기와 담기 버튼, 장바구니 영역(줄 목록, 총액, 주문 버튼), 빈 장바구니 알림, 장바구니 주문, 바로 주문 성공 뒤 장바구니 비우기
- Touches: U1이 만든 `web/src/pages/GuestPage.tsx`, `web/src/components/MenuRow.tsx`, `web/src/styles.css`를 고치고, 새 파일 `web/src/cart.ts`, `web/src/components/QuantityPicker.tsx`, `web/src/components/CartPanel.tsx`, `web/src/components/CartLineRow.tsx`, `web/tests/cart.test.ts`를 만든다. 서버(`server/`)와 기존 `.gitignore`, `AGENTS.md`, `IDEA.md`는 건드리지 않는다
- Tests: TDD로 `bun test` 파일 하나 `web/tests/cart.test.ts`(장바구니 모듈). 화면은 자동 테스트 없이 `vite build` 성공으로 확인. U1 테스트 두 파일도 계속 통과해야 한다

## 입력

- 설계: `construction/u2-cart-order/functional-design/` 의 `entities.md`(Cart, CartLine), `rules.md`(BR10.1~BR12.1), `functional-spec.md`, `frontend-components.md`
- 계약: `inception/contract-design/contract-summary.md` (C2 주문 만들기, C5 장바구니 브라우저 저장)
- 요구사항: `inception/requirements-analysis/requirements.md` (FR3.6, FR4.1~FR4.8과 통과 기준)
- U1 코드: `web/src/pages/GuestPage.tsx`, `web/src/components/MenuRow.tsx`, `web/src/api.ts`(`apiClient.createOrder`), `web/src/lastTable.ts`(저장소 읽기 쓰기의 try/catch 방식)
- 팀 관행: `aidlc/spaces/default/memory/team.md` (TDD, `bun test`만 사용, 화면 자동 테스트 도구 없음)

## 데이터 모델 (모두 설계에서 요구한 요소)

서버 데이터는 바꾸지 않는다. 브라우저 저장 값만 계약 C5 그대로 쓴다. 이 계획은 설계에 없는 데이터 요소를 더하지 않는다.

- 키 `tableOrder.cart.<tableNumber>`, 값 `{ lines: CartLine[] }`
- `CartLine`: `menuId`(정수), `name`(문자열), `price`(0 이상 정수), `quantity`(1~99 정수)

## Functional Design 리뷰 지적 반영

1. **보내는 중 잠금(Major)**: 화면에 `sending` 값 하나를 두고, 바로 주문이든 장바구니 주문이든 보내는 동안 모든 바로 주문 버튼, 담기 버튼, 수량 고르기, 장바구니의 − / + / X 버튼, 장바구니 주문 버튼을 잠근다. 그래서 성공 뒤 비울 때 보내지 않은 줄이 사라지는 일이 없다.
2. **저장 함수 테스트(Major)**: 모듈을 순수 함수와 저장 함수로 나눈다. `parseCart(raw: string | null)`는 순수 함수이고, `loadCart(storage, tableNumber)`, `saveCart(storage, tableNumber, cart)`, `clearCart(storage, tableNumber)`는 `getItem`, `setItem`, `removeItem`을 가진 저장소 객체를 인자로 받는다. 화면은 `window.localStorage`를 넘기고, 테스트는 메모리 저장소를 넘긴다. 테스트 파일은 `web/tests/cart.test.ts`, 실행은 저장소 루트에서 `bun test ./web/tests/cart.test.ts`.
3. **저장 값 검사(Minor)**: `parseCart`는 다음 중 하나라도 맞으면 장바구니 전체를 빈 장바구니로 돌려준다. 값이 없음, JSON이 아님, 최상위가 객체가 아님, `lines`가 배열이 아님, 줄이 객체가 아님, `menuId`가 1 이상 정수가 아님, `name`이 문자열이 아님, `price`가 0 이상 정수가 아님, `quantity`가 1~99 정수가 아님, 같은 `menuId` 줄이 둘 이상. 저장소 읽기와 쓰기에서 예외가 나면 읽기는 빈 장바구니, 쓰기는 무시하고 화면은 계속 동작한다(`lastTable.ts`와 같은 방식).
4. **메뉴를 못 불러왔을 때(Minor)**: 장바구니 영역은 메뉴 불러오기 상태와 관계없이 보여 주고 주문할 수 있다. 저장된 줄의 메뉴가 서버에 없으면 C2가 `MENU_NOT_FOUND`로 거부하고, 화면은 "다시 시도해 주세요"를 보여 주며 장바구니를 그대로 둔다(BR11.4). 손님은 X로 그 줄을 뺄 수 있다.
5. **새로고침 때 장바구니 유지(Minor)**: 장바구니는 `useState`의 처음 값 함수에서 한 번 읽고, 저장은 장바구니를 바꾸는 처리 함수 안에서 바로 한다. 읽기 effect와 저장 effect를 따로 두지 않아 개발 모드 StrictMode에서도 사라지지 않는다.
6. **통과 기준 테스트(Minor)**: 아래 4단계에 FR4.1, FR4.2, FR4.3, FR4.6의 통과 기준 숫자를 그대로 테스트 이름에 넣는다.

## 단계

- [x] 1. **테스트 실행기 확인**: 저장소 루트에서 `bun test ./web/tests/cart.test.ts`가 쓰일 명령임을 확인한다. 새로 설치할 것은 없다(`bun:test`는 Bun에 들어 있다). 테스트 파일은 `web/tsconfig.json`의 빌드 대상 밖(`web/tests/`)에 두어 `vite build`에 영향을 주지 않는다.
- [x] 2. **장바구니 모듈 Red**: `web/tests/cart.test.ts`를 쓴다. `web/src/cart.ts`에서 가져올 함수: `emptyCart`, `addLine`, `increase`, `decrease`, `removeLine`, `lineAmount`, `cartTotal`, `toOrderItems`, `parseCart`, `cartKey`, `loadCart`, `saveCart`, `clearCart`. 테스트 항목:
  - 담기(BR10.2, FR4.1): 스파게티를 수량 1로 두 번 담으면 한 줄 수량 2. 빈 장바구니에 스파게티 수량 3으로 담으면 한 줄 수량 3. 스파게티 60에 50을 더 담으면 99. 99에 다시 담아도 99(FR4.2). 다른 메뉴는 줄 끝에 더해지고 처음 담은 순서가 유지된다. 원래 장바구니 객체는 바뀌지 않는다.
  - − / +(BR10.3, FR4.6): 스파게티 5개에서 −를 한 번 누르면 4개, 총액 40,000원. 1개에서 −는 1개 그대로. 99개에서 +는 99개 그대로. +는 하나 늘린다.
  - X(BR10.4, FR4.6): 스파게티 2개와 스테이크 1개에서 스테이크를 빼면 스파게티 한 줄만 남고 총액 20,000원.
  - 금액(BR10.5, FR4.3): 스파게티 2개와 스테이크 1개면 줄 금액 20,000원과 30,000원, 총액 50,000원. 빈 장바구니는 0.
  - 주문 항목(BR11.2): `toOrderItems`는 줄 순서대로 `{ menuId, quantity }`만 돌려준다.
  - 저장 값 읽기(BR10.6): 정상 값은 그대로 읽는다. `null`, JSON이 아닌 글, 배열, `lines`가 배열 아님, 줄이 객체 아님, `menuId` 문자열, `quantity` 0과 100과 1.5, `price` 음수, `name` 없음, 같은 `menuId` 두 줄은 모두 빈 장바구니.
  - 테이블별 저장(BR10.6, FR4.8): `cartKey(3)`은 `tableOrder.cart.3`. 메모리 저장소에 테이블 3의 장바구니를 저장하고 다시 읽으면 같고, 테이블 4를 읽으면 빈 장바구니. `clearCart`는 그 테이블만 비운다. `getItem`이나 `setItem`이 예외를 던져도 `loadCart`는 빈 장바구니를 돌려주고 `saveCart`는 예외를 밖으로 던지지 않는다.
  - `bun test ./web/tests/cart.test.ts`를 실행해 실패(모듈 없음)를 확인하고 그 출력을 `code-summary.md`의 TDD 기록에 남긴다.
- [x] 3. **장바구니 모듈 Green**: `web/src/cart.ts`를 테스트가 통과할 만큼만 만든다. 타입 `Cart`, `CartLine`, `CartStorage`(`getItem`, `setItem`, `removeItem`)도 이 파일에 둔다. 모든 바꾸기 함수는 새 객체를 돌려준다(React 상태에 바로 쓰기 위해).
- [x] 4. **장바구니 모듈 Refactor**: 수량 범위 맞추기(1~99)를 한 함수로 모으고 저장 값 검사를 정리한다. `bun test ./web/tests/cart.test.ts`가 계속 통과하는지 확인한다.
- [x] 5. **화면 (자동 테스트 없음, 팀 관행)**: Red와 Green 단계 없이 설계대로 만든다.
  - `web/src/components/QuantityPicker.tsx`: 1~99 선택 목록(`select`), 기본 1(BR10.1).
  - `web/src/components/MenuRow.tsx`: U1의 이름, 가격, 바로 주문 버튼은 그대로 두고 QuantityPicker와 담기 버튼을 더한다. 고른 수량은 줄 안의 상태이고 담은 뒤 1로 돌아간다. 새 입력 `onAdd(menu, quantity)`. 잠금 입력 하나로 바로 주문 버튼, 수량 고르기, 담기 버튼을 함께 잠근다.
  - `web/src/components/CartLineRow.tsx`: 이름, − 버튼, 수량, + 버튼, 줄 금액, X 버튼.
  - `web/src/components/CartPanel.tsx`: 줄 목록, 비었으면 "장바구니가 비어 있습니다", 총액, 장바구니 주문 버튼.
  - `web/src/pages/GuestPage.tsx`: `cart` 상태를 `useState(() => loadCart(window.localStorage, tableNumber))`로 만들고, 바꿀 때마다 처리 함수 안에서 `saveCart`로 저장한다(리뷰 지적 5). U1의 `sendingMenuId`를 `sending` 하나로 바꿔 모든 주문 관련 버튼을 잠근다(리뷰 지적 1). 장바구니 주문: 비었으면 `window.alert("메뉴를 먼저 주문한 뒤 결제해 주세요")`만 하고 요청하지 않음(BR11.1), 아니면 `apiClient.createOrder(tableNumber, toOrderItems(cart))`, 성공하면 비우고 저장한 뒤 "주문이 완료되었습니다"(BR11.3), 실패하면 그대로 두고 "다시 시도해 주세요"(BR11.4). 바로 주문 성공 뒤 장바구니를 비우고 저장한다(BR12.1). 장바구니 영역은 메뉴 불러오기 상태와 관계없이 보여 준다(리뷰 지적 4).
  - `web/src/styles.css`: 장바구니 영역과 수량 고르기 스타일을 더한다.
- [x] 6. **환경과 빌드 확인**: `web/`에서 `bun run build`가 성공하는지 확인한다. 저장소 루트에서 이 Unit의 테스트와 U1 테스트를 함께 실행해 모두 통과하는지 확인한다: `bun test ./web/tests/cart.test.ts ./server/tests/repository.test.ts ./server/tests/api.test.ts`.
- [x] 7. **문서와 추적**: `code-summary.md`에 만든 파일과 고친 파일, 주요 결정, TDD 기록(Red 실패 출력), 테스트 결과, 계획과 달라진 점을 적는다. 추적표 `traceability.json`과 `source-manifest.json`은 이어서 대화 쪽에서 만든다.

## Assumptions

- 빈 장바구니 알림은 브라우저 알림 창(`window.alert`)으로 띄운다. 요구사항의 "알림이 뜨고"를 알림 창으로 읽었다(Functional Design `frontend-components.md`).
- 장바구니 영역은 손님 화면의 메뉴 목록 아래에 둔다.
- 서버와 C2 API는 바꾸지 않는다. 빈 목록 거부와 같은 메뉴 합치기는 U1이 이미 만들었다(Contract Design Q4).
- 데이터 모델 요소는 더하지 않는다. 브라우저 저장 값은 계약 C5 그대로다.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "tdd",
  "source": "team",
  "ordering": "테스트 가능한 각 계층(저장소, API)마다 실패하는 `bun test` 테스트를 먼저 작성해 실패를 확인한 뒤, 그 테스트가 통과하도록 구현하고 나서 다음 계층으로 넘어간다.",
  "scope": "classic",
  "test_strategy": "minimal",
  "project_type": "greenfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "우리는 테스트를 먼저 쓰는 TDD로 일하고, `IDEA.md`가 정한 최소 테스트 전략 안에서 핵심 흐름만 테스트한다.\n\n- **Methodology**: tdd\n- **Methodology evidence**: 인터뷰 Q5에서 \"B. 테스트 먼저(TDD): 계층마다 실패하는 테스트를 먼저 쓰고, 그 테스트를 통과하도록 구현합니다\"를 골랐다. `org.md`의 기본값 test-after 대신 이 방식을 팀 관행으로 확인했다.\n- **Ordering**: 테스트 가능한 각 계층(저장소, API)마다 실패하는 `bun test` 테스트를 먼저 작성해 실패를 확인한 뒤, 그 테스트가 통과하도록 구현하고 나서 다음 계층으로 넘어간다.\n- 도구: 테스트 실행기는 `bun test` 하나만 쓴다.\n- 범위: 테스트 전략은 `Minimal`이다. 저장소와 API의 핵심 흐름(메뉴 조회, 주문 생성, 주문 목록 조회, 주문 상태 변경)을 테스트한다.\n- 화면: React 화면 자동 테스트 도구는 추가하지 않는다. 화면은 Vite 빌드 성공과 로컬 실행으로 확인한다.\n- 커버리지: `classic` 스코프는 새 테스트 하한선을 더하지 않으며, 커버리지 수치 목표는 두지 않는다.\n- 회귀: 기존 테스트는 항상 통과 상태를 유지한다.\n- CI: CI 파이프라인은 만들지 않는다. 테스트는 로컬에서 실행한다."
    }
  ],
  "obligations": {
    "strategy": "minimal",
    "strategy_volume": [
      "One verifiable test per requirement at the narrowest effective level.",
      "At least one happy-path unit test per component.",
      "Unit tests are the default; a bugfix/security scope floor may require an integration or E2E regression when that is the narrowest level that reproduces the defect."
    ],
    "scope_floor": [
      "Keep the existing test suite green.",
      "This scope adds no extra new-test floor beyond the selected test strategy."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "tdd",
    "runner_step": "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - Red: write the failing tests and record the failing command output.",
      "Data model / database behavior - Green: implement only enough behavior to pass.",
      "Data model / database behavior - Refactor: improve the implementation while tests stay green.",
      "Repository / data access - Red: write the failing tests and record the failing command output.",
      "Repository / data access - Green: implement only enough behavior to pass.",
      "Repository / data access - Refactor: improve the implementation while tests stay green.",
      "Business logic - Red: write the failing tests and record the failing command output.",
      "Business logic - Green: implement only enough behavior to pass.",
      "Business logic - Refactor: improve the implementation while tests stay green.",
      "API / endpoint - Red: write the failing tests and record the failing command output.",
      "API / endpoint - Green: implement only enough behavior to pass.",
      "API / endpoint - Refactor: improve the implementation while tests stay green.",
      "Frontend behavior - Red: write the failing tests and record the failing command output.",
      "Frontend behavior - Green: implement only enough behavior to pass.",
      "Frontend behavior - Refactor: improve the implementation while tests stay green.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:c2ef66dcbe38e1d34d13afcd61c3642ffaf74668c51dd582ad1194cd754a2422",
  "contract_sha256": "sha256:a0c2b6f47a94f65a181878d90c33768aa343a2fef7fe8bdb8ee04851844fb60d"
}
```
