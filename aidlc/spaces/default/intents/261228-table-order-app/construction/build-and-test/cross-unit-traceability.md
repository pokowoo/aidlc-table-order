# 전체 Unit 추적 — Table Order

`aidlc engine sensor-traceability --stage build-and-test`의 출력으로 썼다. 입력: 세 Unit의 `code-generation/traceability.json`과 `requirements.md`.

## 판정

**FAIL (발견 1건)**: 요구사항 28개 가운데 27개가 Unit에서 만들어졌고, NFR1은 어느 Unit의 추적표에도 없다. NFR1(로컬 빌드와 실행)은 Unit 연결표에서 "Build and Test에서 세 Unit을 함께 확인한다"로 정한 항목이며, 이 단계의 T3(`test-results.md` 로컬 실행 확인)로 확인했다. 다른 Unit으로 넘겨졌지만 만들어지지 않은 항목(handed_off)은 없다.

## 요구사항별

| ID | 상태 | Unit | 파일 |
|---|---|---|---|
| FR1.1 | 만듦 | u1-single-order | `server/src/db.ts` |
| FR1.2 | 만듦 | u1-single-order | `server/src/app.ts` |
| FR1.3 | 만듦 | u1-single-order | `web/src/pages/GuestPage.tsx` |
| FR2.1 | 만듦 | u1-single-order | `server/src/orderValidation.ts` |
| FR2.2 | 만듦 | u1-single-order | `web/src/pages/GuestPage.tsx` |
| FR2.3 | 만듦 | u1-single-order | `server/src/orderValidation.ts` |
| FR3.1 | 만듦 | u1-single-order | `web/src/pages/GuestPage.tsx` |
| FR3.2 | 만듦 | u1-single-order | `server/src/repository.ts` |
| FR3.3 | 만듦 | u1-single-order | `server/src/app.ts` |
| FR3.4 | 만듦 | u1-single-order | `server/src/orderValidation.ts` |
| FR3.5 | 만듦 | u1-single-order | `web/src/pages/GuestPage.tsx` |
| FR3.6 | 만듦 | u2-cart-order | `web/src/pages/GuestPage.tsx` |
| FR4.1 | 만듦 | u2-cart-order | `web/src/cart.ts` |
| FR4.2 | 만듦 | u1-single-order, u2-cart-order | `server/src/orderValidation.ts`, `web/src/components/QuantityPicker.tsx` |
| FR4.3 | 만듦 | u2-cart-order | `web/src/components/CartPanel.tsx` |
| FR4.4 | 만듦 | u1-single-order, u2-cart-order | `server/src/orderValidation.ts`, `web/src/pages/GuestPage.tsx` |
| FR4.5 | 만듦 | u2-cart-order | `web/src/pages/GuestPage.tsx` |
| FR4.6 | 만듦 | u2-cart-order | `web/src/components/CartLineRow.tsx` |
| FR4.7 | 만듦 | u2-cart-order | `web/src/pages/GuestPage.tsx` |
| FR4.8 | 만듦 | u2-cart-order | `web/src/cart.ts` |
| FR4.9 | 만듦 | u1-single-order | `server/src/orderValidation.ts` |
| FR5.1 | 만듦 | u1-single-order | `server/src/repository.ts` |
| FR5.2 | 만듦 | u1-single-order | `web/src/pages/AdminPage.tsx` |
| FR5.3 | 만듦 | u1-single-order | `web/src/pages/AdminPage.tsx` |
| FR6.1 | 만듦 | u3-order-status | `server/src/app.ts` |
| FR6.2 | 만듦 | u3-order-status | `server/src/statusChange.ts` |
| FR6.3 | 만듦 | u3-order-status | `web/src/pages/AdminPage.tsx` |
| NFR1 | Unit 추적표에 없음 | build-and-test | `test-results.md` 로컬 실행 확인(T3) |

## 빠진 항목

- NFR1: 위 판정 참고. 이 단계에서 확인했다.

## 브라우저 확인

화면 관련 요구사항(FR1.3, FR2.2, FR3.1, FR3.5, FR3.6, FR4.x 화면, FR5.2, FR5.3, FR6.3)은 코드에 만들어졌고 Vite 빌드와 타입 검사를 통과했지만, 실제 브라우저에서 실행해 확인하지는 않았다.
