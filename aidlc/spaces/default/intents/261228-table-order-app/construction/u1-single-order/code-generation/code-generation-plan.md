# 코드 생성 계획 — U1 u1-single-order

## Summary

- Builds: 서버(`server/`)의 `bun:sqlite` 저장소와 Express API C1 메뉴 목록, C2 주문 만들기(검증 전체), C3 처리할 주문 목록, 화면(`web/`)의 손님 화면 `/table/<번호>` 바로 주문, 관리자 화면 `/admin` 목록과 새로고침, 손님과 관리자 전환 토글
- Touches: 새 폴더 `server/`, `web/`만 만든다. 기존 `.gitignore`, `AGENTS.md`, `IDEA.md`는 건드리지 않는다. git 브랜치 이름을 `master`에서 `main`으로 바꾼다
- Tests: TDD로 `bun test` 두 파일 `server/tests/repository.test.ts`(저장소 계층), `server/tests/api.test.ts`(API 계층). 화면은 자동 테스트 없이 `vite build` 성공으로 확인

## 입력

- 설계: `construction/u1-single-order/functional-design/` 의 `entities.md`, `rules.md`(BR1.1~BR9.1), `functional-spec.md`, `frontend-components.md`
- 계약: `inception/contract-design/contract-summary.md` (C1~C3, 오류 코드 표와 경계)
- 요구사항: `inception/requirements-analysis/requirements.md` (FR1~FR6, NFR1)
- 팀 관행: `aidlc/spaces/default/memory/team.md` (TDD, `bun test`만 사용, 포매터와 린터 없음, 배포 없음)

## 데이터 모델 (모두 설계에서 요구한 요소)

`server/src/db.ts`가 만드는 SQLite 테이블 세 개. 이 계획은 설계에 없는 데이터 요소를 더하지 않는다.

- `menus`: `menu_id` INTEGER PRIMARY KEY AUTOINCREMENT, `name` TEXT NOT NULL, `price` INTEGER NOT NULL (Menu: menuId, name, price)
- `orders`: `order_id` INTEGER PRIMARY KEY AUTOINCREMENT, `table_number` INTEGER NOT NULL, `total_amount` INTEGER NOT NULL, `status` TEXT NOT NULL, `ordered_at` INTEGER NOT NULL (Order: orderId, tableNumber, totalAmount, status, orderedAt. 시각은 밀리초 정수로 저장하고 응답 때 ISO 8601 UTC 문자열로 바꾼다)
- `order_items`: `order_item_id` INTEGER PRIMARY KEY AUTOINCREMENT, `order_id` INTEGER NOT NULL REFERENCES orders(order_id), `menu_id` INTEGER NOT NULL, `menu_name` TEXT NOT NULL, `unit_price` INTEGER NOT NULL, `quantity` INTEGER NOT NULL (OrderItem: orderItemId, orderId, menuId, menuName, unitPrice, quantity)

## Functional Design 리뷰 지적 4건 반영

1. 검증 순서: 계약 오류 코드 표 순서에 맞춰 같은 메뉴 합치기와 합 99 초과(BR2.6, `INVALID_QUANTITY`)를 메뉴 존재 확인(BR2.5, `MENU_NOT_FOUND`)보다 먼저 확인한다. 최종 순서는 BR2.1 → BR2.2 → BR2.3 → BR2.4 → BR2.6 → BR2.5.
2. JSON이 아닌 본문은 400 `INVALID_REQUEST`로 답한다. 없는 `/api` 경로는 404와 계약의 오류 본문 형식으로 답한다.
3. 주문 시각은 API 계층이 `now()` 함수로 정해 저장소에 넘긴다. 테스트는 `now`를 넣어 시각을 고정할 수 있다. 저장은 밀리초 정수, 응답은 `new Date(ms).toISOString()`.
4. 관리자 목록 불러오기가 실패하면 "다시 시도해 주세요"만 보여 주고 "처리할 주문이 없습니다"는 숨긴다.

## 단계

- [x] 1. **git 브랜치 이름 바꾸기**: 저장소에 아직 커밋이 없으므로 `git branch -m main`으로 `master`를 `main`으로 바꾼다. 커밋이 없어 이 명령이 거부되면 `git symbolic-ref HEAD refs/heads/main`을 쓴다. `git branch --show-current`가 `main`인지 확인한다. 커밋은 하지 않는다.
- [x] 2. **프로젝트 구조와 설정 뼈대**:
  - `server/package.json`(이름 `table-order-server`, `"type": "module"`, scripts `dev: bun --watch src/index.ts`, `start: bun src/index.ts`, `test: bun test`), `server/tsconfig.json`(Bun 권장 설정, `types: ["bun"]`), `server/.gitignore`(`node_modules/`, `data/`)
  - `web/package.json`(이름 `table-order-web`, scripts `dev: vite`, `build: vite build`, `preview: vite preview`), `web/tsconfig.json`(JSX react-jsx, strict), `web/vite.config.ts`(React 플러그인, 개발 서버 포트 5173, `/api`를 `http://localhost:3000`으로 프록시), `web/index.html`, `web/.gitignore`(`node_modules/`, `dist/`)
- [x] 3. **테스트 실행기와 의존성 준비**:
  - `server/`에서 `bun add express`, `bun add -d @types/express @types/bun`
  - `web/`에서 `bun add react react-dom react-router-dom`, `bun add -d vite @vitejs/plugin-react typescript @types/react @types/react-dom`
  - 저장소 루트에서 `bun test ./server/tests/repository.test.ts ./server/tests/api.test.ts`가 실행되는지 확인한다(테스트 파일이 아직 없으면 파일을 찾지 못했다는 출력이 정상).
- [x] 4. **저장소 계층 Red**: `server/tests/repository.test.ts`를 쓴다. 각 테스트는 `openDatabase(":memory:")`로 새 DB를 연다. 테스트 항목:
  - 기본 메뉴 3개(스파게티 10000, 리조또 20000, 스테이크 30000)를 이 순서로 넣는다(BR1.1). 같은 DB로 다시 열기 동작(`seedMenus` 두 번 호출)을 해도 3개 그대로다.
  - `listMenus()`는 menuId 오름차순(BR1.2).
  - `findMenusByIds([..])`는 있는 메뉴만 돌려준다(BR2.5에서 사용).
  - `insertOrder({ tableNumber, items, totalAmount, status, orderedAt })`는 주문과 항목을 한 트랜잭션으로 저장하고, 항목에 당시 메뉴 이름과 가격이 남는다(BR3.2, BR3.3). 항목 저장 중 실패하면 주문도 남지 않는다.
  - `listOpenOrders()`는 COMPLETED를 빼고, 같은 시각을 직접 넣은 테이블 5, 2, 7 주문이 2, 5, 7 순으로, 같은 시각과 같은 테이블이면 orderId 순으로 나오며, 각 주문은 항목을 포함한다(BR4.1). 저장 순서가 다른 두 시각은 이른 시각이 먼저다.
  - `bun test ./server/tests/repository.test.ts`를 실행해 실패(모듈 없음)를 확인하고 그 출력을 `code-summary.md`의 TDD 기록에 남긴다.
- [x] 5. **저장소 계층 Green**: `server/src/db.ts`(`openDatabase(path)`: `bun:sqlite`로 열고 `PRAGMA foreign_keys = ON`, 위 테이블 세 개를 `CREATE TABLE IF NOT EXISTS`, 메뉴가 0개면 기본 메뉴 넣기)와 `server/src/repository.ts`(`createRepository(db)`: `listMenus`, `findMenusByIds`, `insertOrder`, `listOpenOrders`)를 테스트가 통과할 만큼만 만든다. 저장소는 밀리초 정수 `orderedAt`을 그대로 돌려준다. 타입은 `server/src/types.ts`(Menu, OrderStatus, OrderItem, Order)에 둔다.
- [x] 6. **저장소 계층 Refactor**: SQL 문을 준비된 문장(`db.query`)으로 정리하고 행을 camelCase 객체로 바꾸는 함수를 한곳에 모은다. 테스트가 계속 통과하는지 확인한다.
- [x] 7. **API 계층 Red**: `server/tests/api.test.ts`를 쓴다. `createApp({ repository, now })`를 `:memory:` DB로 만들어 `app.listen(0)`으로 띄우고 `fetch`로 부른다. 테스트 항목:
  - C1: 200 `{ menus }`, 기본 메뉴 3개, menuId 순.
  - C2 성공: 201 `{ order }`, status RECEIVED, `orderedAt`이 넣은 `now` 값의 ISO 문자열, 총액이 저장된 가격 기준(요청에 `price`, `totalAmount`가 있어도 무시), 같은 메뉴 두 줄이 한 줄로 합쳐지고 처음 나온 순서 유지, 같은 요청을 두 번 보내면 주문 두 개(BR3.4).
  - C2 오류(본문 `{ error: { code, message } }`, 저장 안 됨을 C3로 확인): JSON이 아닌 본문과 `tableNumber: "3"`, `items`가 배열이 아님 → `INVALID_REQUEST`; `tableNumber` 0과 1.5 → `INVALID_TABLE_NUMBER`; `items: []` → `EMPTY_ORDER`; 수량 0, 100, 같은 메뉴 합 99 초과 → `INVALID_QUANTITY`; 없는 menuId → `MENU_NOT_FOUND`; 합 99 초과와 없는 메뉴가 함께 있으면 `INVALID_QUANTITY`(리뷰 지적 1).
  - C3: 200 `{ orders }`, 주문이 없으면 빈 배열, 만든 주문이 시각 순으로 나온다.
  - 저장소가 예외를 던지면 500 `INTERNAL_ERROR`이고 응답에 내부 오류 내용이 없다(BR9.1).
  - 없는 `/api` 경로는 404와 오류 본문(리뷰 지적 2).
  - `bun test ./server/tests/api.test.ts`로 실패를 확인하고 출력을 TDD 기록에 남긴다.
- [x] 8. **API 계층 Green**: `server/src/orderValidation.ts`(`validateOrderRequest(body, findMenusByIds)`: BR2.1 → BR2.2 → BR2.3 → BR2.4 → BR2.6 → BR2.5 순서로 확인하고 처음 걸린 오류 하나 또는 합친 항목과 메뉴 정보를 돌려준다), `server/src/errors.ts`(`ApiError(status, code, message)`), `server/src/app.ts`(`createApp({ repository, now })`: `express.json()`, 라우트 C1~C3, 총액 계산 BR3.1, JSON 해석 오류를 400 `INVALID_REQUEST`로, 없는 `/api` 경로를 404로, 그 밖의 예외를 500 `INTERNAL_ERROR`로 바꾸고 서버 로그에 남기는 오류 처리), `server/src/index.ts`(DB 파일 `server/data/table-order.sqlite`, 폴더가 없으면 만든다, 환경 변수 `DB_PATH`와 `PORT`(기본 3000)로 바꿀 수 있다)를 테스트가 통과할 만큼 만든다. 없는 경로의 404 본문 코드는 계약 코드 목록 안에서 `INVALID_REQUEST`를 쓴다.
- [x] 9. **API 계층 Refactor**: 라우트 처리와 응답 변환(밀리초를 ISO 문자열로)을 정리한다. 두 테스트 파일을 함께 실행해 모두 통과하는지 확인한다: `bun test ./server/tests/repository.test.ts ./server/tests/api.test.ts`.
- [x] 10. **화면 (자동 테스트 없음, 팀 관행)**: Red와 Green 단계 없이 설계대로 만든다.
  - `web/src/api.ts`(apiClient: `getMenus`, `createOrder`, `getOrders`. 2xx가 아니거나 JSON이 아니거나 네트워크 오류면 실패로 돌려준다, BR5.3), `web/src/types.ts`, `web/src/lastTable.ts`(localStorage 키 `tableOrder.lastTable` 읽기와 쓰기, 기본 1), `web/src/format.ts`(가격 `10,000원`, 상태 한글 접수/준비중/완료, 시각 현지 표시)
  - `web/src/main.tsx`, `web/src/App.tsx`(Header와 ModeToggle, 경로 `/table/:tableNumber`, `/admin`, 그 밖은 `/table/1`로)
  - `web/src/components/ModeToggle.tsx`(BR7.1), `MenuRow.tsx`, `OrderRow.tsx`, `StatusMessage.tsx`
  - `web/src/pages/GuestPage.tsx`(번호 확인 BR5.1, 마지막 테이블 저장, 메뉴 불러오기와 실패 시 다시 시도 버튼, 바로 주문 수량 1과 보내는 동안 버튼 잠금 BR5.2, 성공 "주문이 완료되었습니다" BR5.4, 실패 "다시 시도해 주세요" BR5.3)
  - `web/src/pages/AdminPage.tsx`(열 때와 새로고침 버튼 때만 불러오기 BR6.2, 빈 목록 "처리할 주문이 없습니다" BR6.1, 실패하면 "다시 시도해 주세요"를 보여 주고 이전 목록과 빈 목록 안내를 숨김, 리뷰 지적 4)
  - `web/src/styles.css`(간단한 기본 스타일)
- [x] 11. **환경과 빌드 확인**: `web/`에서 `bun run build`(vite build)가 성공하는지 확인한다. 두 테스트 파일을 다시 실행해 모두 통과하는지 확인한다.
- [x] 12. **문서와 추적**: `code-summary.md`에 만든 파일, 주요 결정, TDD 기록(Red 실패 출력), 테스트 결과, 계획과 달라진 점을 적는다. 추적표 `traceability.json`과 `source-manifest.json`은 이어서 대화 쪽에서 만든다.

## Assumptions

- 포트는 API 서버 3000, Vite 개발 서버 5173이다. 둘은 따로 띄우고 Vite가 `/api`를 API 서버로 넘긴다(Units Generation의 배치 결정).
- 없는 `/api` 경로의 404 응답 코드는 계약의 오류 코드 목록에 별도 값이 없어 `INVALID_REQUEST`를 쓴다.
- 화면 경로 처리에는 `react-router-dom`을 쓴다. 데이터 모델 요소는 더하지 않는다.
- DB 파일과 `node_modules/`는 새로 만드는 `server/.gitignore`, `web/.gitignore`로 git에서 뺀다. 루트 `.gitignore`는 건드리지 않는다.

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
