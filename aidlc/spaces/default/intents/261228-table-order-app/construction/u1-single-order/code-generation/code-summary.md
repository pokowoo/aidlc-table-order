# 코드 요약 — U1 u1-single-order

승인된 `code-generation-plan.md`의 12단계를 순서대로 실행했다. 테스트 방식은 Testing Contract의 TDD(`source: team`)이고, 저장소 계층과 API 계층마다 실패하는 `bun test` 테스트를 먼저 쓰고 실패를 확인한 뒤 구현했다. 화면은 팀 관행대로 자동 테스트 없이 `vite build` 성공으로 확인했다.

## 만든 파일과 바꾼 것

### git
- 브랜치 이름 `master`를 `main`으로 바꿨다(`git branch -m main`, 커밋 없음). `git branch --show-current` 결과는 `main`.

### 서버 `server/`
| 파일 | 내용 |
|---|---|
| `server/package.json` | 이름 `table-order-server`, `"type": "module"`, scripts `dev`, `start`, `test`. `bun add`가 `dependencies`(express ^5.3.0)와 `devDependencies`(@types/bun ^1.5.0, @types/express ^5.0.6)를 더함 |
| `server/bun.lock` | `bun add`가 만든 잠금 파일 |
| `server/node_modules/` | `bun add`가 만든 설치 폴더(git 제외) |
| `server/tsconfig.json` | Bun 권장 설정, `types: ["bun"]`, `strict` |
| `server/.gitignore` | `node_modules/`, `data/` |
| `server/src/types.ts` | Menu, OrderStatus, OrderItem, Order (저장소 모양, `orderedAt`은 밀리초 정수) |
| `server/src/db.ts` | `openDatabase(path)`: `bun:sqlite`로 열고 `PRAGMA foreign_keys = ON`, 테이블 3개 `CREATE TABLE IF NOT EXISTS`, `seedMenus(db)`: 메뉴가 0개일 때만 기본 메뉴 3개(BR1.1) |
| `server/src/repository.ts` | `createRepository(db)`: `listMenus`, `findMenusByIds`, `insertOrder`(한 트랜잭션), `listOpenOrders`(BR4.1 정렬). 준비된 문장(`db.query`)과 행 변환 함수(`toMenu`, `toOrderItem`, `toOrder`)를 한곳에 모음 |
| `server/src/errors.ts` | 계약의 오류 코드 타입 `ErrorCode`, `ApiError(status, code, message)` |
| `server/src/orderValidation.ts` | `validateOrderRequest(body, findMenusByIds)`: BR2.1 → BR2.2 → BR2.3 → BR2.4 → BR2.6 → BR2.5 순서, 처음 걸린 오류 하나 또는 합친 항목과 메뉴 정보를 돌려줌 |
| `server/src/app.ts` | `createApp({ repository, now })`: `express.json()`, C1~C3 라우트, 총액 계산(BR3.1), 응답 변환(밀리초를 ISO 문자열로), 없는 `/api` 경로 404, 오류 처리(규칙 오류는 계약 코드, JSON 해석 오류는 400 `INVALID_REQUEST`, 그 밖은 500 `INTERNAL_ERROR`와 서버 로그) |
| `server/src/index.ts` | 실행 진입점. DB 파일 기본 `server/data/table-order.sqlite`(폴더가 없으면 만듦), 환경 변수 `DB_PATH`, `PORT`(기본 3000) |
| `server/tests/repository.test.ts` | 저장소 계층 테스트 11개 |
| `server/tests/api.test.ts` | API 계층 테스트 22개 |

### 화면 `web/`
| 파일 | 내용 |
|---|---|
| `web/package.json` | 이름 `table-order-web`, scripts `dev`, `build`, `preview`. `bun add`가 `dependencies`(react ^19.3.1, react-dom ^19.3.1, react-router-dom ^7.18.8)와 `devDependencies`(vite ^8.4.6, @vitejs/plugin-react ^6.4.0, typescript ^7.1.2, @types/react ^19.3.4, @types/react-dom ^19.3.0)를 더함 |
| `web/bun.lock` | `bun add`가 만든 잠금 파일 |
| `web/node_modules/` | `bun add`가 만든 설치 폴더(git 제외) |
| `web/dist/` | `vite build` 결과(git 제외) |
| `web/tsconfig.json` | `jsx: react-jsx`, `strict` |
| `web/vite.config.ts` | React 플러그인, 포트 5173, `/api`를 `http://localhost:3000`으로 프록시 |
| `web/index.html` | 진입 HTML (`lang="ko"`) |
| `web/.gitignore` | `node_modules/`, `dist/` |
| `web/src/types.ts` | 계약 모양의 Menu, OrderStatus, OrderItem, Order(`orderedAt` 문자열), OrderItemRequest |
| `web/src/api.ts` | `apiClient`: `getMenus`, `createOrder`, `getOrders`. 2xx가 아니거나 JSON이 아니거나 네트워크 오류면 `{ ok: false }` (BR5.3) |
| `web/src/lastTable.ts` | `parseTableNumber`(BR5.1), localStorage 키 `tableOrder.lastTable` 읽기와 쓰기, 기본 1 (BR7.1) |
| `web/src/format.ts` | 가격 `10,000원`, 상태 접수/준비중/완료, 시각 현지 표시 |
| `web/src/main.tsx`, `web/src/App.tsx` | `BrowserRouter`, Header와 ModeToggle, 경로 `/table/:tableNumber`, `/admin`, 그 밖은 `/table/1` |
| `web/src/components/ModeToggle.tsx` | 손님이면 `/admin`, 관리자면 마지막 테이블 손님 화면 (BR7.1) |
| `web/src/components/MenuRow.tsx`, `OrderRow.tsx`, `StatusMessage.tsx` | 메뉴 줄, 주문 줄, 알림 줄 |
| `web/src/pages/GuestPage.tsx` | 번호 확인(BR5.1), 마지막 테이블 저장, 메뉴 불러오기와 다시 시도 버튼, 바로 주문 수량 1과 보내는 동안 버튼 잠금(BR5.2), 성공과 실패 안내(BR5.3, BR5.4) |
| `web/src/pages/AdminPage.tsx` | 열 때와 새로고침 버튼 때만 불러오기(BR6.2), 빈 목록 안내(BR6.1), 실패하면 이전 목록과 빈 목록 안내를 숨기고 "다시 시도해 주세요"만 보여 줌(리뷰 지적 4) |
| `web/src/styles.css` | 간단한 기본 스타일 |

기존 파일 `.gitignore`, `AGENTS.md`, `IDEA.md`는 건드리지 않았다. 지운 파일은 없다.

## 주요 구현 결정

- **데이터 모델**: 계획에 적힌 테이블 3개와 열만 만들었다. 설계(`entities.md`)의 "메뉴 이름 유일"과 "(orderId, menuId) 한 번만" 제약은 DB 제약으로 더하지 않고 동작으로 지킨다. 기본 메뉴는 메뉴가 0개일 때만 넣고, 같은 메뉴 줄은 검증 단계에서 한 줄로 합친다.
- **트랜잭션**: `insertOrder`는 `db.transaction`으로 주문 행과 항목 행을 함께 저장한다. 항목 저장이 실패하면 주문 행도 되돌린다(테스트로 확인).
- **주문 시각**: API 계층이 주입된 `now()`로 정해 저장소에 밀리초 정수로 넘기고, 응답 때 `new Date(ms).toISOString()`으로 바꾼다(리뷰 지적 3).
- **검증 결과 형태**: `validateOrderRequest`는 예외 대신 `{ ok, error }` 또는 `{ ok, tableNumber, lines }`를 돌려주고, 라우트가 오류를 `ApiError`로 던져 공통 오류 처리기가 계약 본문으로 바꾼다.
- **응답 모양**: 주문 항목 응답은 계약의 필드(`menuId`, `menuName`, `unitPrice`, `quantity`)만 내보낸다. 저장소 내부 키(`orderItemId`, `orderId`)는 응답에 넣지 않는다.
- **오류 처리**: Express 5는 동기 핸들러의 예외를 오류 처리기로 넘긴다. body-parser의 `entity.parse.failed`는 400 `INVALID_REQUEST`, 그 밖의 예상하지 못한 오류는 `console.error`로 남기고 500 `INTERNAL_ERROR`와 고정 문구만 돌려준다(BR9.1).
- **없는 `/api` 경로**: 404와 `{ error: { code: "INVALID_REQUEST", message } }` (계획의 Assumptions).
- **화면 실패 판단**: `apiClient`의 공통 `request`가 2xx 아님, JSON 해석 실패, 객체가 아닌 본문, 네트워크 오류를 모두 실패로 돌려주고, 화면은 언제나 "다시 시도해 주세요"를 보여 준다.
- **자동화 친화 속성**: 버튼과 주요 목록에 `data-testid`를 붙였다(개발자 지식 문서의 규칙).

## TDD 기록

### 실행기 준비 (단계 3)
`bun test ./server/tests/repository.test.ts ./server/tests/api.test.ts` 출력(테스트 파일이 아직 없음, 계획이 정상으로 본 출력):
```
bun test v1.5.0 (9749a871a)
The following filters did not match any test files:
 ./server/tests/repository.test.ts ./server/tests/api.test.ts
```

### 저장소 계층 Red (단계 4)
명령: `bun test ./server/tests/repository.test.ts`
```
bun test v1.5.0 (9749a871a)
server\tests\repository.test.ts:
# Unhandled error between tests
-------------------------------
error: Cannot find module '../src/db' from 'C:\Users\djldw\aidlc-table-order\server\tests\repository.test.ts'
-------------------------------
 0 pass
 1 fail
 1 error
Ran 1 test across 1 file. [83.00ms]
```

### 저장소 계층 Green (단계 5)
같은 명령: `11 pass, 0 fail, 20 expect() calls, Ran 11 tests across 1 file.`

### 저장소 계층 Refactor (단계 6)
준비된 문장(`db.query`)과 행 변환 함수를 정리한 뒤 같은 명령: `11 pass, 0 fail`.

### API 계층 Red (단계 7)
명령: `bun test ./server/tests/api.test.ts`
```
bun test v1.5.0 (9749a871a)
server\tests\api.test.ts:
# Unhandled error between tests
-------------------------------
error: Cannot find module '../src/app' from 'C:\Users\djldw\aidlc-table-order\server\tests\api.test.ts'
-------------------------------
 0 pass
 1 fail
 1 error
Ran 1 test across 1 file. [33.00ms]
```

### API 계층 Green (단계 8)
같은 명령: `22 pass, 0 fail, 81 expect() calls, Ran 22 tests across 1 file.`

### API 계층 Refactor (단계 9)
응답 변환(`toOrderResponse`), 항목과 총액 계산(`toOrderItems`, `calculateTotal`), 오류 처리기(`handleError`)를 함수로 나눈 뒤 두 파일 함께 실행:
`bun test ./server/tests/repository.test.ts ./server/tests/api.test.ts` → `33 pass, 0 fail, 101 expect() calls, Ran 33 tests across 2 files.`

## 테스트 결과 (단계 11 최종)

| 확인 | 명령 | 결과 |
|---|---|---|
| 단위 테스트 | `bun test ./server/tests/repository.test.ts ./server/tests/api.test.ts` (저장소 루트) | 33 pass, 0 fail, 101 expect() calls, 2 files |
| 화면 빌드 | `bun run build` (`web/`, vite v8.4.6) | 성공, 32 modules, `dist/index.html` 0.40 kB, `dist/assets/index-*.css` 1.36 kB, `dist/assets/index-*.js` 262.64 kB, 종료 코드 0 |
| 화면 타입 확인(추가) | `bun x tsc --noEmit -p .` (`web/`) | 오류 없음, 종료 코드 0 |
| 서버 타입 확인(추가) | `bun ../web/node_modules/typescript/bin/tsc --noEmit -p .` (`server/`, TypeScript 7.1.2) | 오류 없음, 종료 코드 0 |

테스트 항목:
- 저장소: 기본 메뉴 3개와 순서, `seedMenus` 반복 호출, menuId 순서, `findMenusByIds`(있는 것만, 빈 목록), 주문과 항목 저장(당시 이름과 가격), 항목 저장 실패 시 주문도 없음, COMPLETED 제외, 같은 시각의 테이블 5, 2, 7 정렬과 같은 테이블의 orderId 정렬, 저장 순서와 다른 시각 정렬, 빈 목록.
- API: C1 응답, C2 성공(총액, 요청 가격과 총액 무시, 서버 시각 ISO 문자열, 같은 메뉴 합치기와 순서, 같은 요청 두 번은 주문 두 개), C2 오류 13가지(`INVALID_REQUEST` 5가지, `INVALID_TABLE_NUMBER` 0과 1.5, `EMPTY_ORDER`, `INVALID_QUANTITY` 0, 100, 합 99 초과, `MENU_NOT_FOUND`, 합 99 초과와 없는 메뉴가 함께면 `INVALID_QUANTITY`)와 각각 저장 안 됨, C3 빈 목록과 시각 순서, 저장소 예외 500 `INTERNAL_ERROR`(내부 내용 숨김, 서버 로그 호출), 주문 저장 예외 500, 없는 `/api` 경로 404.

## 쓰고 실행하지 않은 테스트

없다. 쓴 테스트 33개를 모두 실행했다. 화면 자동 테스트는 팀 관행(`team.md`의 Testing Posture)에 따라 쓰지 않았다. 손님 화면과 관리자 화면의 실제 동작(주문 뒤 관리자 화면 새로고침으로 확인)은 Build and Test의 로컬 실행 확인에서 한다. 이 단계에서는 API 서버와 Vite 개발 서버를 띄우지 않았다.

## 계획과 달라진 점

- `web/package.json`에 계획에 적히지 않은 `"type": "module"`과 `"private": true`를, `server/package.json`에 `"private": true`를 넣었다. Vite와 Bun 프로젝트의 일반 설정이며 동작과 의존성은 바뀌지 않는다.
- 계획에 없는 타입 확인(`tsc --noEmit`)을 두 폴더에서 한 번씩 추가로 실행했다. 이미 설치된 `web/`의 TypeScript를 썼고, 새로 설치한 것은 없다.
- 단계 3의 실행기 확인 명령은 셸이 `web/` 폴더에 머문 상태에서 실행됐다. 출력은 계획이 정상으로 본 "파일을 찾지 못함"과 같았고, 그 뒤 모든 테스트 명령은 저장소 루트에서 실행했다.
- 데이터 모델 요소는 더하지 않았다.
