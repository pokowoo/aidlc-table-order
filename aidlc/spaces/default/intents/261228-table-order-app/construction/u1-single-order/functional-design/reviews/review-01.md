## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-28T11:02:04Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261228-table-order-app/construction/u1-single-order/functional-design/rules.md > BR2.7 검증 순서 (BR2.5, BR2.6) | 계약(contract-summary.md 오류 코드 표 아래)은 "여러 규칙에 동시에 걸리면 위 표의 순서대로 처음 걸린 규칙 하나만 돌려준다"고 하고, 표에서 `INVALID_QUANTITY`(같은 메뉴를 합친 수량 99 초과 포함)가 `MENU_NOT_FOUND`보다 앞에 있다. 그런데 BR2.7은 메뉴 존재(BR2.5, `MENU_NOT_FOUND`)를 합친 수량 검사(BR2.6, `INVALID_QUANTITY`)보다 먼저 한다. 예를 들어 없는 menuId 999 한 줄과 스파게티 60개 줄 두 개가 함께 든 요청은 계약대로라면 `INVALID_QUANTITY`, 이 설계대로라면 `MENU_NOT_FOUND`가 된다. 테스트가 `code`로 규칙을 확인하므로 계약과 테스트가 어긋난다. | 합친 수량 검사(BR2.6)를 메뉴 존재 검사(BR2.5) 앞으로 옮기거나, 지금 순서를 유지하려면 C2 소유자인 U1이 contract-summary.md의 순서 문장을 먼저 고쳐 두 문서가 같은 순서를 말하게 한다. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261228-table-order-app/construction/u1-single-order/functional-design/functional-spec.md > 흐름 1. 서버 시작 3단계, rules.md > BR9.1 | 계약은 "본문이 JSON이 아니면" `INVALID_REQUEST`이고 "모든 오류는" `{ error: { code, message } }` 본문을 돌려준다고 한다. 설계는 "규칙 오류는 400, 그 밖의 오류는 500 `INTERNAL_ERROR`"로만 나눈다. 깨진 JSON 본문은 라우트에 닿기 전 본문 해석 단계에서 실패하므로 BR2.1이 아니라 "그 밖의 오류"로 분류되어 500이 될 수 있다. 정해지지 않은 `/api/...` 경로도 어느 규칙에 해당하는지 없어 계약 형식이 아닌 기본 응답이 나갈 수 있다. | 흐름 1이나 BR2.1, BR9.1에 "본문을 JSON으로 읽지 못하면 400 `INVALID_REQUEST`"를 명시하고, 정해지지 않은 API 경로의 응답(예: 404와 계약 오류 본문)을 정한다. API 계층 테스트 목록에 깨진 JSON 본문 경우를 더한다. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261228-table-order-app/construction/u1-single-order/functional-design/functional-spec.md > 테스트 범위 저장소 계층, rules.md > BR3.3, entities.md > Order.orderedAt | 테스트 범위는 저장소 테스트에서 "같은 시각을 직접 넣어" 정렬을 확인한다고 하지만(FR5.1 통과 기준), BR3.3은 orderedAt을 "서버 현재 시각"으로만 정한다. 시각을 누가 정하는지(API 계층이 정해 저장소에 넘기는지, 저장소가 직접 읽는지)가 없어, 저장소가 직접 시각을 읽게 만들면 이 테스트를 쓸 수 없다. entities.md의 `timestamp`와 계약의 ISO 8601 문자열 사이 변환 위치도 적혀 있지 않다(요구사항은 저장 형식 세부를 Functional Design에 맡겼다). | 주문 저장 흐름에 "API 계층이 서버 시각을 정해 저장소 저장 함수에 넘긴다(테스트는 이 값을 직접 넘긴다)" 같은 한 줄을 더하고, 저장하는 시각 형식과 같은 시각끼리 정렬이 맞는 형식인지를 entities.md에 적는다. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261228-table-order-app/construction/u1-single-order/functional-design/frontend-components.md > 구성 요소 계층 AdminPage의 OrderList와 EmptyNotice, functional-spec.md > 흐름 6. 3단계 | 흐름 6은 새로고침이 실패하면 "이전 목록은 지운다"고 한다. 이때 목록이 빈 상태가 되는데, EmptyNotice("처리할 주문이 없습니다")가 목록이 비었을 때 나오는지 불러오기가 성공했을 때만 나오는지가 정해져 있지 않다. 실패 때 두 문구가 함께 보이면 운영자는 서버가 꺼졌는데도 처리할 주문이 없다고 읽을 수 있다. | BR6.1이나 frontend-components.md에 "EmptyNotice는 loadState가 완료이고 목록이 빈 배열일 때만 보여 주고, 실패일 때는 '다시 시도해 주세요'만 보여 준다"를 적는다. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| 선언된 도구 없음 | 실행하지 않음 | 이 단계 정의와 디스패치 모두 검증 도구를 정하지 않았다. 교차 참조는 직접 확인했다: traceability.json의 FR 17개가 story map의 U1 17행과 일치하고, 대상 BR ID는 모두 rules.md에 있으며, 엔터티와 오류 코드, 정렬 규칙은 contract-summary.md C1~C3, components.md의 소유 관계와 맞는다. |

### Summary

설계는 계약 C1~C3, 구성 요소 소유(OrderManagement는 MenuCatalog 함수로만 메뉴 확인), U1의 FR 17개를 빠짐없이 따르고 있어 개발자가 추측 없이 구현할 수 있다. 사람이 승인 전에 볼 만한 점은 계약과 어긋나는 검증 순서(합친 수량과 메뉴 존재), 깨진 JSON 본문의 오류 코드, 같은 시각 정렬 테스트를 위한 주문 시각 주입 방식으로, 모두 작은 문장 추가로 해결된다.
