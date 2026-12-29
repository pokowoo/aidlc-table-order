# 테스트 결과 — Table Order

실행일: 2026-12-29. 실행 위치: 저장소 루트(`c:\Users\djldw\aidlc-table-order`), Bun 1.5.0, Windows.

## 빌드

| 명령 | 위치 | 결과 |
|---|---|---|
| `bun run build` (vite build) | `web/` | 성공. 36 modules, `dist/index.html` 0.40 kB, CSS 2.30 kB, JS 268.20 kB, 188ms |

## 단위 테스트 (Unit별 명령, 중복 없이 한 번씩)

| Unit | 명령 | 통과 | 실패 | 건너뜀 |
|---|---|---|---|---|
| U1 u1-single-order | `bun test ./server/tests/repository.test.ts ./server/tests/api.test.ts` | 33 | 0 | 0 |
| U2 u2-cart-order | `bun test ./web/tests/cart.test.ts` | 38 | 0 | 0 |
| U3 u3-order-status | `bun test ./server/tests/status.repository.test.ts ./server/tests/status.api.test.ts` | 30 | 0 | 0 |
| 합계 | | 101 | 0 | 0 |

U2 출력의 `[cart] 읽기 실패` 같은 줄은 저장소 예외 테스트가 일부러 던진 예외를 모듈이 기록한 것이며 실패가 아니다.

U3의 다섯 가지 거부(건너뛰기, 되돌리기, 완료 주문 변경, 없는 상태 값, 없는 주문)는 `status.api.test.ts`에서 각각 자동 테스트로 확인했다(FR6.2).

## 로컬 실행 확인 (NFR1, Node에서 실제 서버 실행)

API 서버를 `PORT=3100`, `DB_PATH=data/smoke-check.sqlite`로 띄우고 PowerShell `Invoke-RestMethod`로 불렀다. 확인 뒤 서버를 껐다.

1. `GET /api/menus` → 응답 정상.
2. `POST /api/orders` `{tableNumber:3, items:[{menuId:1,quantity:2},{menuId:3,quantity:1}]}` → 주문 1, 총액 50,000원, RECEIVED.
3. `PATCH /api/orders/1/status` `{status:PREPARING}` → PREPARING.
4. `PATCH /api/orders/1/status` `{status:RECEIVED}`(되돌리기) → 거부.
5. `GET /api/orders` → `{"orders":[{"orderId":1,"tableNumber":3,"items":[{"menuId":1,"menuName":"스파게티","unitPrice":10000,"quantity":2},{"menuId":3,"menuName":"스테이크","unitPrice":30000,"quantity":1}],"totalAmount":50000,"status":"PREPARING","orderedAt":"2026-12-29T05:27:49.005Z"}]}` — 되돌리기 뒤에도 상태가 PREPARING 그대로다.

이 확인은 실제 서버 프로세스와 HTTP 요청으로 한 통합 확인이다. 브라우저에서 한 확인이 아니다.

## 화면 확인

화면 자동 테스트 도구는 팀 관행에 따라 두지 않았다. 화면 동작은 `vite build` 성공과 타입 검사(코드 생성 때 `tsc --noEmit` 오류 없음)까지만 확인했다. 실제 브라우저에서 손님 화면과 관리자 화면을 눌러 보는 확인은 이 단계에서 하지 않았다. 각 Unit의 `unit-test-instructions.md` "로컬 실행 확인"이 그 절차다.

## 커버리지

커버리지 하한선은 없다(`classic` 스코프, 팀 관행). 커버리지 명령은 실행하지 않았다.

## 실패

없음.

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| T1-unit-tests | 각 Unit `code-generation-plan.md` `## Testing Contract` (scope floor: 기존 테스트 통과 유지) | 모든 Unit 테스트 통과 | 101 pass, 0 fail | 위 단위 테스트 표 | build-and-test | Met |
| T2-web-build | `team.md` `## Testing Posture`(화면은 Vite 빌드 성공으로 확인) | `vite build` 성공 | 성공 | 위 빌드 표 | build-and-test | Met |
| T3-nfr1-local-run | `requirements.md` NFR1, `team.md` `## Deployment` | 로컬에서 API 서버가 뜨고 주문 만들기, 상태 변경, 목록 조회가 동작 | 동작함 | 위 로컬 실행 확인 1~5 | build-and-test | Met |
| T4-screens-in-browser | `team.md` `## Deployment`(손님 화면과 관리자 화면 동작 확인) | 브라우저에서 두 화면이 동작 | 브라우저로 실행하지 않음 | 없음. 화면 자동 테스트 도구 없음(팀 관행) | build-and-test | Unverified |
| T5-ci | Testing Contract scope floor | CI 실행 | 해당 없음 | the plan runs no CI Pipeline | ci-pipeline | N/A |
