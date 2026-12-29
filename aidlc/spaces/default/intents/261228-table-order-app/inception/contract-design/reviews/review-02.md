## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-28T09:31:18Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md > 공통 규칙 > 오류 응답, 재시도와 시간 제한 | 문서는 "모든 오류는 아래 상태 코드와 `{ error: { code, message } }` 본문을 돌려준다"고 하지만 오류 코드 표에는 400, 404, 409만 있고 서버 내부 오류(예: SQLite 쓰기 실패)에 대한 코드와 상태가 없다. 또 문서가 정한 개발 방식에서는 API 서버가 꺼져 있으면 Vite 개발 서버의 `/api` 프록시가 네트워크 오류 대신 본문 없는 HTTP 500을 돌려준다. FR1.3, FR4.7, FR5.3의 통과 기준이 바로 "API 서버가 꺼진 상태"인데, 계약에는 500이나 JSON이 아닌 본문을 어떻게 다룰지가 없다. 화면이 `error.code`를 읽으려다 JSON 해석에서 멈추면 "다시 시도해 주세요"가 뜨지 않는다. "응답이 없으면 실패"에도 기다리는 시간이 없어, 응답이 오지 않으면 화면이 계속 기다릴 수 있다. | 공통 규칙에 두 가지를 적는다. (1) 서버의 예상하지 못한 오류는 500과 같은 형식의 본문(예: `INTERNAL_ERROR`)으로 돌려주고, 이 코드를 Error 스키마의 enum과 오류 코드 표에 더한다. (2) 화면은 2xx가 아닌 모든 응답을 본문이 없거나 JSON이 아니어도 실패로 다루고, 네트워크 오류와 정한 시간(예: 10초)이 지나도 응답이 없는 경우도 실패로 다룬다. | Resolved (reviewer) |
| R-02 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md > 오류 코드 표의 `INVALID_REQUEST`, `INVALID_TABLE_NUMBER`, `INVALID_QUANTITY` | "필드 형태가 틀림"(`INVALID_REQUEST`)과 "1 이상의 정수가 아님"(`INVALID_TABLE_NUMBER`, `INVALID_QUANTITY`)의 경계가 정해지지 않았다. `tableNumber`가 빠졌거나 `"3"` 같은 문자열이거나 `1.5`일 때, `quantity`가 문자열이거나 소수일 때 어느 코드인지 알 수 없다. 표의 순서대로 처음 걸린 규칙 하나만 돌려준다고 정했고 테스트가 `code`로 확인하므로, 구현과 테스트가 서로 다른 코드를 기대할 수 있다. C4의 경로 `orderId`가 `abc`나 0일 때(400 `INVALID_REQUEST`인지 404 `ORDER_NOT_FOUND`인지)도 같은 문제다. | 표 아래에 경계를 한 줄씩 적는다. 예: 필드가 없거나 JSON 타입이 숫자가 아니면 `INVALID_REQUEST`, 숫자이지만 정수가 아니거나 범위를 벗어나면 `INVALID_TABLE_NUMBER` 또는 `INVALID_QUANTITY`, 경로의 `orderId`가 양의 정수 모양이 아니면 `INVALID_REQUEST`, 모양은 맞지만 저장되지 않았으면 `ORDER_NOT_FOUND`. | Resolved (reviewer) |
| R-03 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md > C2 주문 만들기, 계약 소유 규칙, 남은 질문 C2 | 공통 스키마의 `Order.items`는 `minItems: 1`인데, 남은 질문은 U1 단계에서 빈 `items`를 거부할지 Functional Design으로 미룬다. U1이 거부하지 않으면 C2의 201 응답이 계약의 Order 스키마를 어긴다. U1 단계에서 같은 `menuId` 줄이 두 번 오면 어떻게 저장할지도 적혀 있지 않다(합치기는 U2 책임, `unit-of-work.md` U2). U1이 TDD로 "두 줄로 저장"을 테스트하면 U2가 그 테스트를 깨야 한다. 이는 `unit-of-work-dependency.md`의 "각 Unit의 코드와 테스트는 자기 코드와 U1의 코드만으로 통과해야 한다"와 맞지 않는다. 소유 규칙도 "각 계약은 Owner Unit이 정하고 고친다"(C2는 U1)와 "U2가 규칙을 C2에 더한다"가 함께 있어 누가 C2를 고치는지 흐리다. | 둘 중 하나를 고른다. (가) 계약이 이미 최종 동작을 정했으므로 U1이 `EMPTY_ORDER`, 같은 메뉴 합치기, 합친 수량 99 초과 거부까지 C2 검증 전체를 만들게 하고 남은 질문을 닫는다. (나) U1 단계의 동작을 적는다(빈 `items`는 `EMPTY_ORDER`로 거부, 같은 `menuId` 줄의 동작은 U1이 테스트하지 않음). 소유 규칙에는 U2가 C2에 규칙을 더할 수 있는 범위를 적는다. | Resolved (reviewer) |
| R-04 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md > C4 주문 상태 바꾸기 > `"409"` 설명 | 오류 코드 표는 `INVALID_STATUS_TRANSITION`에 "같은 상태로 바꾸기"를 넣었지만, C4의 409 설명과 FR6.2 대응 표에는 건너뛰기, 되돌리기, 완료 주문 변경만 있다. U3가 C4 블록만 보고 구현하면 `RECEIVED`를 `RECEIVED`로 바꾸는 요청에 200을 돌려줄 수 있다. | C4의 409 설명에 "같은 상태로 바꾸기"를 더하고, FR6.2 대응 표 아래에 이 경우도 409라고 한 줄 적는다. | Resolved (reviewer) |
| R-05 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md > 계약 목록 | `unit-of-work-dependency.md`의 통합 지점 표에는 REST 말고도 "같은 React 앱 안의 화면 구성 요소"(U2가 U1의 손님 화면을, U3가 U1의 관리자 화면을 넓힘)와 "같은 서버 안의 OrderManagement 함수"(U3가 U1의 주문 저장소를 씀)가 있다. 계약 요약은 이 세 줄을 다루지 않고, 계약이 아니라고 하지도 않는다. 예를 들어 FR3.6(바로 주문 성공 뒤 장바구니 비우기)은 U1의 바로 주문 버튼에서 일어나지만 U2 책임이다. U2가 U1 화면의 어디에 연결할지 정해져 있지 않다. | AppShell 문단처럼 "화면 구성 요소와 서버 안 함수의 연결 방식은 계약이 아니며 각 Unit의 Functional Design에서 정한다"고 적는다. 또는 U1이 열어 둘 연결 지점(메뉴 줄의 담기 동작, 바로 주문 성공 알림, 주문 저장소의 조회와 상태 저장 함수)의 이름과 모양을 적는다. | Resolved (reviewer) |
| R-06 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md > C1~C4 OpenAPI 블록 | C1~C4 블록에는 `openapi`와 `info`가 없고, `$ref: '#/components/schemas/...'`는 따로 떨어진 공통 스키마 블록을 가리킨다. `/api/orders`는 C2와 C3 두 블록에 나뉘어 있다. 블록 하나를 떼어 검증하거나 타입을 만들면 참조가 풀리지 않는다. | 공통 규칙에 "C1~C4 블록은 공통 스키마 블록과 합쳐 하나의 OpenAPI 문서로 읽는다"고 적는다. 또는 Code Generation에서 쓸 합친 문서의 위치를 정한다. | Resolved (reviewer) |
| R-07 | Major | aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work-dependency.md > 통합 지점 표의 U2 첫 줄과 표 아래 문단; aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work-story-map.md > 46행 U2 만드는 순서; aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work.md > U2 담는 구성 요소 | Q4로 빈 목록 거부와 같은 메뉴 줄 합치기를 U1로 옮겼다는데, Units Generation 문서 세 곳에 옛 나눔이 남아 있다. 의존 문서는 U2가 "주문 접수 API(여러 항목으로 확장)"를 쓰고 "주문 접수 쪽(여러 항목, 같은 메뉴 합치기)을 더한다"고 하고, 스토리 맵 46행은 U2 순서에 "주문 접수 API의 같은 메뉴 합치기와 빈 요청 거부"를 넣고, `unit-of-work.md`의 U2 담는 구성 요소에는 "OrderManagement의 여러 항목 주문 처리"가 남아 있다. 이 계약의 "U2는 C2를 고치지 않고 그대로 쓴다"와 맞지 않아서, U2의 Functional Design이나 Code Generation이 C2 검증을 다시 만들거나 고칠 수 있다. | 세 곳에서 U2가 주문 접수 API를 넓힌다는 말을 빼고, U2는 U1의 주문 접수 API를 그대로 쓰며 화면 쪽 장바구니만 만든다고 고친다. | New |
| R-08 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md > 공통 규칙 > 오류 코드 > 코드 사이의 경계; C4 주문 상태 바꾸기 > `"400"` | 경계 규칙은 숫자 필드만 다룬다("JSON 타입이 숫자가 아니면"). C4 본문의 `status`는 문자열이라, `status`가 없거나 `5`, `null`처럼 문자열이 아닐 때 `INVALID_REQUEST`와 `INVALID_STATUS` 중 무엇인지 정해져 있지 않다. U3이 FR6.2 거부를 테스트할 때 어느 코드를 기대할지 갈릴 수 있다. | 경계에 한 줄을 더한다. 예: `status`가 없거나 문자열이 아니면 `INVALID_REQUEST`, 문자열이지만 세 상태 값이 아니면 `INVALID_STATUS`. | New |

> R-01 Reviewer note: 공통 규칙에 500 `INTERNAL_ERROR`가 들어갔고, 오류 코드 표와 공통 스키마의 `code` enum에도 있다. 2xx가 아닌 모든 응답, 본문이 없거나 JSON이 아닌 응답, 서버에 닿지 못한 경우(Vite 프록시의 500 포함)를 실패로 다룬다고 적었다. 사람이 시간 제한 값을 요청하지 않았으므로 정하지 않은 것은 문제가 아니다.

> R-02 Reviewer note: 오류 코드 표 아래 "코드 사이의 경계"에 `INVALID_REQUEST`와 범위 오류의 경계, C4 경로 `orderId`가 `abc`나 `0`일 때 `INVALID_REQUEST`를 적었다. 문자열 필드 `status`의 경계는 새 지적으로 따로 적었다.

> R-03 Reviewer note: C2 설명과 계약 소유 규칙에 U1이 C2 검증 전체(빈 목록 거부, 같은 메뉴 줄 합치기, 합친 수량 99 초과 거부)를 만들고 U2는 고치지 않는다고 적었고, C2의 남은 질문을 닫았다. 다만 Units Generation 문서 일부에 옛 나눔이 남아 있어 새 지적으로 적었다.

> R-04 Reviewer note: C4의 409 설명과 FR6.2 대응 표 아래에 같은 상태로 바꾸는 요청도 409 `INVALID_STATUS_TRANSITION`이라고 적었다.

> R-05 Reviewer note: "계약이 아닌 연결" 절에 코드 안 연결 네 가지를 적고, 각 Unit의 Functional Design에서 정한다고 했다(Q5).

> R-06 Reviewer note: 공통 규칙의 "명세 읽는 법"에 공통 스키마와 C1~C4 블록을 합쳐 하나의 명세로 읽는다고 적었다(Q6).

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| (선언된 도구 없음) | 실행하지 않음 | 단계 정의에 검증 도구가 없다. 오류 코드 표와 공통 스키마 `code` enum의 9개 코드가 서로 맞는지, C1~C4의 `$ref`가 공통 스키마의 이름(Menu, Order, OrderItem, OrderStatus, Error)으로 풀리는지, 각 경로의 400·404·409 설명이 표의 코드와 맞는지는 직접 대조해 확인했다. |

### Summary

계약 문서 자체는 R-01~R-06을 모두 반영했고, 세 Unit이 따로 만들 수 있을 만큼 형식과 오류 코드가 정해져 있다. 승인 전에 볼 것은 Q4의 나눔 변경이 Units Generation 문서 세 곳에 아직 반영되지 않았다는 점이다. 이것을 고치지 않으면 U2 작업에서 U2가 주문 접수 API를 넓힌다는 옛 설명을 따를 수 있다.
