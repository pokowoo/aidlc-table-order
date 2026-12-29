# 코드 요약 — U2 u2-cart-order

승인된 계획 `code-generation-plan.md`의 1~7단계를 차례로 실행했다. 방법론은 Testing Contract의 TDD(`bun test`)이고, 화면은 팀 관행대로 자동 테스트 없이 `vite build`로 확인했다. 서버(`server/`)와 `.gitignore`, `AGENTS.md`, `IDEA.md`는 바꾸지 않았다.

## 만든 파일

| 파일 | 내용 | 규칙 |
|---|---|---|
| `web/src/cart.ts` | 장바구니 모듈. 타입 `Cart`, `CartLine`, `CartStorage`, 상수 `MIN_QUANTITY`(1), `MAX_QUANTITY`(99). 순수 함수 `emptyCart`, `addLine`, `increase`, `decrease`, `removeLine`, `lineAmount`, `cartTotal`, `toOrderItems`, `parseCart`, `cartKey`. 저장소를 인자로 받는 `loadCart`, `saveCart`, `clearCart` | BR10.2~BR10.6, BR11.2 |
| `web/src/components/QuantityPicker.tsx` | 1~99 선택 목록(`select`). 값과 잠금은 부모가 정한다 | BR10.1 |
| `web/src/components/CartLineRow.tsx` | 장바구니 한 줄: 이름, − 버튼, 수량, + 버튼, 줄 금액, X 버튼 | BR10.3~BR10.5 |
| `web/src/components/CartPanel.tsx` | 장바구니 영역: 줄 목록, 비었으면 "장바구니가 비어 있습니다", 총액, "장바구니 주문" 버튼 | BR10.5, BR11.1 |
| `web/tests/cart.test.ts` | 장바구니 모듈 테스트 38개 | BR10.2~BR10.6, BR11.2 |

## 고친 파일

| 파일 | 바꾼 내용 | 규칙 |
|---|---|---|
| `web/src/components/MenuRow.tsx` | U1의 이름, 가격, 바로 주문 버튼은 그대로 두고 QuantityPicker와 "담기" 버튼을 더했다. 고른 수량은 줄 안의 상태(기본 1)이고 담은 뒤 1로 돌아간다. 새 입력 `onAdd(menu, quantity)`. 잠금 입력 `disabled` 하나로 바로 주문 버튼, 수량 고르기, 담기 버튼을 함께 잠근다 | BR10.1 |
| `web/src/pages/GuestPage.tsx` | `cart` 상태를 `useState`의 처음 값 함수에서 `loadCart`로 한 번 읽고, 바꿀 때마다 처리 함수(`updateCart`) 안에서 `saveCart`로 저장한다. U1의 `sendingMenuId`를 `sending` 하나로 바꿔 보내는 동안 모든 주문 관련 버튼을 잠근다. 장바구니 주문(빈 장바구니면 `window.alert`만), 성공 시 비우기, 실패 시 유지, 바로 주문 성공 뒤 비우기. 장바구니 영역은 메뉴 불러오기 상태와 관계없이 보여 준다 | BR10.6, BR11.1~BR11.4, BR12.1 |
| `web/src/styles.css` | 수량 고르기(`.quantity-picker`)와 장바구니 영역(`.cart-panel`, `.cart-line` 등) 스타일을 끝에 더했다. 기존 규칙은 바꾸지 않았다 | 없음 |

지운 파일은 없다.

## 주요 결정

- **모듈 나누기(리뷰 지적 2)**: `parseCart(raw)`는 순수 함수이고, `loadCart`, `saveCart`, `clearCart`는 `getItem`, `setItem`, `removeItem`을 가진 `CartStorage`를 인자로 받는다. 테스트는 메모리 저장소와 예외를 던지는 저장소를 넘긴다.
- **수량 범위 한곳에서 맞추기(Refactor)**: `clampQuantity`가 1~99를 맞추고, `changeQuantity`가 담기(같은 메뉴), +, −의 공통 처리를 한다. 저장 값 검사는 `parseLine`(줄 하나)과 `isIntegerAtLeast`로 나눴다.
- **저장 값 검사(리뷰 지적 3)**: 값 없음, JSON 아님, 최상위가 객체가 아님(배열 포함), `lines`가 배열 아님, 줄이 객체 아님, `menuId`가 1 이상 정수 아님, `name`이 문자열 아님, `price`가 0 이상 정수 아님, `quantity`가 1~99 정수 아님, 같은 `menuId` 줄이 둘 이상 중 하나라도 맞으면 장바구니 전체를 빈 장바구니로 돌려준다.
- **저장소 예외**: 읽기 예외는 기록(`console.error`)하고 빈 장바구니, 쓰기와 지우기 예외는 기록만 하고 밖으로 던지지 않는다. `lastTable.ts`와 같은 방식이며, 오류를 조용히 삼키지 않도록 읽기 실패도 기록한다.
- **보내는 중 잠금(리뷰 지적 1)**: `sending` 하나가 바로 주문 버튼, 수량 고르기, 담기 버튼, − / + / X 버튼, 장바구니 주문 버튼을 모두 잠그고, 각 처리 함수도 `sending`이면 아무것도 하지 않는다. 그래서 성공 뒤 장바구니를 비울 때 보내지 않은 줄이 사라지지 않는다.
- **주문 보내기 한곳에서 처리**: 바로 주문과 장바구니 주문은 `sendOrder(items)` 하나를 쓴다. 성공하면 장바구니를 빈 목록으로 저장하고 "주문이 완료되었습니다", 실패하면 장바구니를 그대로 두고 "다시 시도해 주세요". 바로 주문은 누른 메뉴 하나, 수량 1만 보낸다(BR5.2).
- **비울 때 저장 방식**: BR11.3이 "빈 목록으로 저장한다"고 정했으므로 화면은 `saveCart(..., emptyCart())`를 쓴다. `clearCart`는 계획대로 모듈에 두고 테스트했지만 화면에서는 쓰지 않는다.
- **새로고침 때 장바구니 유지(리뷰 지적 5)**: 읽기 effect와 저장 effect를 두지 않았다. `GuestOrdering`은 U1처럼 `key={tableNumber}`로 테이블이 바뀌면 다시 만들어지므로, 테이블마다 그 테이블의 장바구니를 처음 값으로 읽는다.
- **빈 장바구니에서도 주문 버튼을 누를 수 있다**: 누르면 알림 창이 떠야 하므로(BR11.1) 장바구니 주문 버튼은 보내는 중에만 잠근다. − / + 버튼도 1과 99에서 잠그지 않고, 눌러도 바뀌지 않게 했다(BR10.3).
- **자동 테스트용 표시**: 새 버튼과 목록에 `data-testid`를 붙였다(`menu-row-add-button`, `quantity-picker-select`, `cart-panel-order-button`, `cart-line-row-decrease-button` 등).

## TDD 기록

### 1단계: 테스트 실행기

- `bun --version` → `1.5.0`. `bun:test`는 Bun에 들어 있어 새로 설치한 것은 없다.
- 테스트 파일은 `web/tests/`에 두었다. `web/tsconfig.json`의 `include`는 `src`, `vite.config.ts`뿐이라 `vite build`에 영향을 주지 않는다.
- 이 Unit의 명령(저장소 루트): `bun test ./web/tests/cart.test.ts`

### 2단계: Red

`web/tests/cart.test.ts`를 먼저 쓰고, `web/src/cart.ts`가 없는 상태에서 실행했다.

```
> bun test ./web/tests/cart.test.ts
bun test v1.5.0 (9749a871a)
web\tests\cart.test.ts:
# Unhandled error between tests
-------------------------------
error: Cannot find module '../src/cart' from 'C:\Users\djldw\aidlc-table-order\web\tests\cart.test.ts'
-------------------------------
 0 pass
 1 fail
 1 error
Ran 1 test across 1 file. [92.00ms]
```

### 3단계: Green

`web/src/cart.ts`를 테스트가 통과할 만큼 만들고 같은 명령을 실행했다.

```
> bun test ./web/tests/cart.test.ts
 38 pass
 0 fail
 50 expect() calls
Ran 38 tests across 1 file. [66.00ms]
```

### 4단계: Refactor

수량 범위 맞추기를 `clampQuantity`와 `changeQuantity`로 모으고, 저장 값 검사를 `parseLine`, `isIntegerAtLeast`, `parseJson`으로 나누고, 읽기 실패 기록을 더한 뒤 다시 실행했다.

```
> bun test ./web/tests/cart.test.ts
 38 pass
 0 fail
 50 expect() calls
Ran 38 tests across 1 file. [37.00ms]
```

출력 중간의 `[cart] 읽기 실패`, `[cart] 저장 실패`, `[cart] 지우기 실패`와 그 스택은 "저장소가 예외를 던져도…" 테스트가 일부러 던진 예외를 모듈이 기록한 것이다. 테스트 실패가 아니다.

## 테스트 결과

### 이 Unit과 U1 테스트 함께 (6단계, 저장소 루트)

```
> bun test ./web/tests/cart.test.ts ./server/tests/repository.test.ts ./server/tests/api.test.ts
 71 pass
 0 fail
 151 expect() calls
Ran 71 tests across 3 files. [355.00ms]
```

- `web/tests/cart.test.ts`: 38개 통과
- `server/tests/repository.test.ts`: 11개 통과 (U1, 바꾸지 않음)
- `server/tests/api.test.ts`: 22개 통과 (U1, 바꾸지 않음)

### 테스트와 통과 기준

| 테스트 묶음 | 통과 기준 숫자 |
|---|---|
| 담기 (BR10.2, FR4.1, FR4.2) | 수량 1을 두 번 담으면 2, 빈 장바구니에 3을 담으면 3, 60+50은 99, 99에 다시 담아도 99, 순서 유지, 원래 객체 그대로 |
| − / + (BR10.3, FR4.6) | 5에서 −는 4와 총액 40,000원, 1에서 −는 1, 99에서 +는 99, +는 하나 늘림 |
| X (BR10.4, FR4.6) | 스파게티 2와 스테이크 1에서 스테이크를 빼면 스파게티 한 줄, 총액 20,000원 |
| 금액 (BR10.5, FR4.3) | 줄 금액 20,000원과 30,000원, 총액 50,000원. 빈 장바구니 0 |
| 주문 항목 (BR11.2) | 줄 순서대로 `{ menuId, quantity }`만. 빈 장바구니는 빈 목록 |
| 저장 값 읽기 (BR10.6) | 정상 값 그대로, 틀린 모양 16가지와 "틀린 줄 하나가 섞인 경우"는 모두 빈 장바구니 |
| 테이블별 저장 (BR10.6, FR4.8) | `cartKey(3)`은 `tableOrder.cart.3`, 테이블 3 저장 뒤 다시 읽으면 같고 테이블 4는 빈 장바구니, `clearCart`는 그 테이블만, 저장소 예외에도 동작 |

### 화면 빌드 (6단계, `web/`)

```
> bun run build
$ vite build
vite v8.4.6 building client environment for production...
✓ 36 modules transformed.
dist/index.html                   0.40 kB │ gzip:  0.29 kB
dist/assets/index-BrIjN9lM.css    2.15 kB │ gzip:  0.79 kB
dist/assets/index-DgMj_V01.js   267.06 kB │ gzip: 84.78 kB
✓ built in 149ms
```

`vite build`는 타입을 검사하지 않으므로, 이미 설치된 TypeScript로 `web/`에서 `bun x --no-install tsc --noEmit -p tsconfig.json`도 실행했다. 오류 없이 끝났다(종료 코드 0). 새로 설치한 것은 없다.

## 쓰고 실행하지 않은 테스트

없다. 쓴 테스트는 모두 실행했다.

화면 동작(수량 고르기, 장바구니 영역, 빈 장바구니 알림 창, 장바구니 주문, 바로 주문 뒤 비우기, 새로고침 뒤 유지)은 팀 관행대로 자동 테스트를 두지 않았다. `unit-test-instructions.md`의 "로컬 실행 확인" 1~6을 아직 브라우저에서 해 보지 않았으며, Build and Test의 로컬 실행 확인에서 한다.

## 계획과 달라진 점

1. **`window.localStorage`를 감싼 저장소 객체**: 계획은 `useState(() => loadCart(window.localStorage, tableNumber))`였다. 저장소가 막힌 브라우저에서는 `window.localStorage`를 읽는 것만으로 예외가 날 수 있는데, 그 예외는 `loadCart`의 try 밖에서 나서 화면이 멈춘다. 그래서 `GuestPage.tsx`에 `window.localStorage`를 호출 때 읽는 `browserStorage` 객체를 두고 이것을 `loadCart`, `saveCart`에 넘긴다. 리뷰 지적 3의 "저장소 예외에도 화면은 계속 동작한다"를 지키기 위한 것이며, 새 파일이나 데이터 요소는 없다.
2. **새 줄의 수량도 1~99로 맞춤**: Refactor에서 `addLine`이 새 줄을 만들 때도 `clampQuantity`를 거치게 했다. 화면의 수량 고르기가 이미 1~99만 넘기므로 화면 동작은 같고, 모듈이 범위 밖 값을 받아도 C5 모양을 지킨다.
3. **상수 `MIN_QUANTITY`, `MAX_QUANTITY` 내보내기**: QuantityPicker가 같은 범위를 쓰도록 `cart.ts`에서 내보냈다. 데이터 요소가 아니라 상수다.
4. **추가 확인**: 계획에 없던 `tsc --noEmit` 타입 검사를 한 번 더 실행했다(설치된 도구만 사용).

그 밖에는 계획대로다. 추적표 `traceability.json`과 `source-manifest.json`은 계획 7단계대로 이 작업에서 만들지 않았다.
