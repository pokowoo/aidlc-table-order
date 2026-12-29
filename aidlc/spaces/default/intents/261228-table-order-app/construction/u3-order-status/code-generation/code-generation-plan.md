# 코드 생성 계획 — U3 u3-order-status

## Summary

- Builds: 서버(`server/`)의 주문 상태 변경 규칙과 C4 `PATCH /api/orders/{orderId}/status`(주문 번호 모양, status 형태, 상태 값, 주문 존재, 한 단계 앞으로만, 조건부 변경), 저장소의 주문 한 건 찾기와 조건부 상태 바꾸기, 관리자 화면 주문 줄의 다음 단계 버튼("준비중으로", "완료로")과 성공·실패 처리
- Touches: U1이 만든 `server/src/repository.ts`, `server/src/app.ts`, `web/src/api.ts`, `web/src/format.ts`, `web/src/components/OrderRow.tsx`, `web/src/pages/AdminPage.tsx`, `web/src/styles.css`를 고치고, 새 파일 `server/src/statusChange.ts`, `server/tests/status.repository.test.ts`, `server/tests/status.api.test.ts`를 만든다. U1 테스트 파일과 기존 `.gitignore`, `AGENTS.md`, `IDEA.md`는 건드리지 않는다
- Tests: TDD로 `bun test` 두 파일 `server/tests/status.repository.test.ts`(저장소 계층), `server/tests/status.api.test.ts`(API 계층). 화면은 자동 테스트 없이 `vite build` 성공으로 확인. U1, U2 테스트도 계속 통과해야 한다

## 입력

- 설계: `construction/u3-order-status/functional-design/` 의 `entities.md`, `rules.md`(BR13.1~BR14.3), `functional-spec.md`, `frontend-components.md`
- 계약: `inception/contract-design/contract-summary.md` (C4, 오류 코드 표와 경계, 처음 걸린 규칙 하나)
- 요구사항: `inception/requirements-analysis/requirements.md` (FR6.1~FR6.3, 다섯 가지 거부는 모두 자동 테스트)
- U1 코드: `server/src/app.ts`(`createApp`, `toOrderResponse`, `handleError`, 마지막 `/api` 404 처리), `server/src/repository.ts`, `server/src/errors.ts`(`ApiError`, `ErrorCode`), `server/src/types.ts`, `web/src/api.ts`, `web/src/pages/AdminPage.tsx`, `web/src/components/OrderRow.tsx`
- 팀 관행: `aidlc/spaces/default/memory/team.md` (TDD, `bun test`만 사용)

## 데이터 모델 (모두 설계에서 요구한 요소)

테이블, 열, 속성을 더하지 않는다. U1의 `orders.status`(RECEIVED, PREPARING, COMPLETED) 값만 바꾼다.

## Functional Design 리뷰 지적 반영

1. **검증 순서 테스트**: 두 규칙에 함께 걸리는 요청을 테스트한다. 없는 주문에 `CANCELLED` → 400 `INVALID_STATUS`(404 아님). 경로 `abc`에 status 없음 → 400 `INVALID_REQUEST`. 없는 주문에 건너뛰는 변경 `COMPLETED` → 404 `ORDER_NOT_FOUND`(409 아님).
2. **주문 번호 범위**: 경로 값은 `^[1-9][0-9]*$`에 맞고 `Number.isSafeInteger`인 값만 받는다. `007`, `0`, `abc`, `1.5`, `-1`, 안전한 정수보다 큰 값은 400 `INVALID_REQUEST`.
3. **저장소 함수 모양**: `findOrder(orderId: number): Order | null`(항목 포함, 없으면 `null`), `updateOrderStatus(orderId: number, from: OrderStatus, to: OrderStatus): Order | null`(지금 상태가 `from`일 때만 바꾸고 바뀐 주문을 항목과 함께 돌려줌, 바뀐 행이 없으면 `null`). 규칙은 `server/src/statusChange.ts`의 `validateStatusChange(orderIdParam: string, body: unknown)`(BR13.1~BR13.3, 결과는 `{ ok: true, orderId, status }` 또는 `{ ok: false, error: ApiError }`)와 `canTransition(from, to)`(BR13.5)로 둔다. 객체 확인은 이 파일 안의 작은 함수로 한다.
4. **화면 거부 안내 확인 방법**: `unit-test-instructions.md`의 로컬 확인에 두 가지를 적는다. 관리자 화면 탭 두 개에서 같은 접수 주문을 한 탭에서 "준비중으로" 바꾼 뒤 다른 탭에서 다시 "준비중으로"를 누르면 409로 거부되어 "다시 시도해 주세요"가 보이고 그 탭의 상태는 그대로다. 서버를 끈 채 버튼을 눌러도 같은 안내가 보인다.
5. **화면 세부**: `nextStatus(status)`와 `nextStatusLabel(status)`는 `web/src/format.ts`에 둔다. 상태 변경 실패 안내는 목록 위, 새로고침 버튼 아래의 U1 안내 줄(StatusMessage)에 보여 준다. 새 버튼의 `data-testid`는 `order-row-next-status-button`.

## 단계

- [x] 1. **테스트 실행기 확인**: 저장소 루트에서 `bun test ./server/tests/status.repository.test.ts ./server/tests/status.api.test.ts`가 쓰일 명령임을 확인한다. 새로 설치할 것은 없다.
- [x] 2. **저장소 계층 Red**: `server/tests/status.repository.test.ts`를 쓴다. `openDatabase(":memory:")`와 `createRepository`를 쓴다. 테스트 항목:
  - `findOrder`: 있는 주문은 항목과 함께, 없는 번호는 `null`.
  - `updateOrderStatus`: RECEIVED 주문을 RECEIVED에서 PREPARING으로 바꾸면 바뀐 주문(항목 포함)을 돌려주고 다시 찾아도 PREPARING. 지금 상태가 `from`과 다르면 `null`이고 상태 그대로. 없는 주문은 `null`.
  - COMPLETED로 바꾼 주문은 `listOpenOrders()`에서 빠진다(FR6.3).
  - `bun test ./server/tests/status.repository.test.ts`로 실패를 확인하고 출력을 `code-summary.md`의 TDD 기록에 남긴다.
- [x] 3. **저장소 계층 Green**: `server/src/repository.ts`에 `findOrder`, `updateOrderStatus`를 더한다. 조건부 변경은 `UPDATE orders SET status = ? WHERE order_id = ? AND status = ?`로 하고 바뀐 행 수로 판단한다. 기존 함수는 바꾸지 않는다.
- [x] 4. **저장소 계층 Refactor**: 주문 한 건을 항목과 함께 읽는 부분을 `listOpenOrders`와 함께 쓰도록 정리한다. U1 저장소 테스트와 새 테스트가 모두 통과하는지 확인한다: `bun test ./server/tests/repository.test.ts ./server/tests/status.repository.test.ts`.
- [x] 5. **API 계층 Red**: `server/tests/status.api.test.ts`를 쓴다. U1 API 테스트처럼 `createApp({ repository, now })`를 `:memory:` DB로 `listen(0)`해 `fetch`로 부른다. 테스트 항목:
  - 성공(FR6.1): RECEIVED 주문을 PREPARING으로 200 `{ order }`(status PREPARING, orderedAt ISO 문자열, 항목 포함), 다시 COMPLETED로 200, 그 뒤 C3 목록에서 빠짐(FR6.3).
  - 다섯 가지 거부(FR6.2), 각각 거부 뒤 C3 또는 저장소로 상태가 그대로인지 확인: 건너뛰기 RECEIVED에서 COMPLETED 409 `INVALID_STATUS_TRANSITION`, 되돌리기 PREPARING에서 RECEIVED 409, 완료 주문 변경 COMPLETED에서 PREPARING 409, 없는 상태 값 `CANCELLED` 400 `INVALID_STATUS`, 없는 주문 404 `ORDER_NOT_FOUND`.
  - 같은 상태로 바꾸기 RECEIVED에서 RECEIVED 409.
  - 형태 오류 400 `INVALID_REQUEST`: status 없음, `""`, `5`, `null`, JSON이 아닌 본문, 경로 `abc`, `0`, `007`, `1.5`, `99999999999999999999`.
  - 검증 순서(리뷰 지적 1): 없는 주문에 `CANCELLED` 400 `INVALID_STATUS`, 경로 `abc`에 status 없음 400 `INVALID_REQUEST`, 없는 주문에 `COMPLETED` 404.
  - 저장소 `findOrder`가 예외를 던지면 500 `INTERNAL_ERROR`.
  - `bun test ./server/tests/status.api.test.ts`로 실패를 확인하고 출력을 TDD 기록에 남긴다.
- [x] 6. **API 계층 Green**: `server/src/statusChange.ts`(`validateStatusChange`, `canTransition`)를 만들고, `server/src/app.ts`에 C4 라우트를 C3 라우트 뒤, 마지막 `/api` 404 처리 앞에 붙인다. 순서: `validateStatusChange` → `findOrder`(없으면 404) → `canTransition`(안 되면 409) → `updateOrderStatus`(`null`이면 409) → 200 `{ order: toOrderResponse(order) }`. 오류는 `ApiError`로 던져 U1의 `handleError`가 바꾼다.
- [x] 7. **API 계층 Refactor**: 라우트 처리를 정리한다. 서버 테스트 네 파일을 함께 실행해 모두 통과하는지 확인한다: `bun test ./server/tests/repository.test.ts ./server/tests/api.test.ts ./server/tests/status.repository.test.ts ./server/tests/status.api.test.ts`.
- [x] 8. **화면 (자동 테스트 없음, 팀 관행)**: Red와 Green 단계 없이 설계대로 만든다.
  - `web/src/api.ts`: `updateOrderStatus(orderId, status)`를 더한다. C4를 `PATCH`로 부르고 `{ order }`의 order를 돌려준다. 실패 판단은 U1과 같다.
  - `web/src/format.ts`: `nextStatus(status)`(RECEIVED는 PREPARING, PREPARING은 COMPLETED, COMPLETED는 `null`)와 `nextStatusLabel(status)`("준비중으로", "완료로")를 더한다.
  - `web/src/components/OrderRow.tsx`: 입력 `disabled`, `onNextStatus(order)`를 더하고, 다음 상태가 있을 때만 버튼(`data-testid="order-row-next-status-button"`)을 보여 준다. U1 표시는 그대로.
  - `web/src/pages/AdminPage.tsx`: `sending` 값으로 보내는 동안 모든 상태 버튼과 새로고침 버튼을 잠근다(BR14.1). 성공하면 응답의 주문으로 그 줄을 바꾸고, COMPLETED면 목록에서 뺀다(BR14.2, 목록이 비면 U1의 빈 목록 안내). 실패하면 "다시 시도해 주세요"를 새로고침 버튼 아래 안내 줄에 보여 주고 줄은 그대로 둔다(BR14.3). 다음 버튼 누르기와 새로고침 때 안내를 지운다.
  - `web/src/styles.css`: 상태 버튼 스타일을 더한다.
- [x] 9. **환경과 빌드 확인**: `web/`에서 `bun run build`가 성공하는지 확인한다. 저장소 루트에서 모든 테스트 파일을 함께 실행해 모두 통과하는지 확인한다: `bun test ./server/tests/repository.test.ts ./server/tests/api.test.ts ./server/tests/status.repository.test.ts ./server/tests/status.api.test.ts ./web/tests/cart.test.ts`.
- [x] 10. **문서와 추적**: `code-summary.md`에 만든 파일과 고친 파일, 주요 결정, TDD 기록(Red 실패 출력), 테스트 결과, 계획과 달라진 점을 적는다. 추적표 `traceability.json`과 `source-manifest.json`은 이어서 대화 쪽에서 만든다.

## Assumptions

- 상태 변경이 성공하면 목록 전체를 다시 부르지 않고 응답의 주문으로 그 줄만 바꾼다. 버튼을 누른 결과이므로 자동 갱신 금지(BR6.2)와 어긋나지 않는다.
- 조건부 변경은 한 서버 안에서는 실제로 겹치지 않지만, 상태가 확인 뒤 바뀐 경우를 409로 돌려주는 방어 장치로 둔다.
- 데이터 모델 요소는 더하지 않는다.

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
