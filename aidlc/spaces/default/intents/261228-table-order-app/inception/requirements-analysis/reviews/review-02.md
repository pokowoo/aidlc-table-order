## Review

**Verdict:** READY
**Reviewer:** aidlc-product-lead-agent
**Date:** 2026-12-28T07:28:37Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > FR4.1, FR4.2 | 장바구니에 담는 동작(FR4.1)과 수량 범위(FR4.2)만 있고, 담은 수량을 줄이거나 잘못 담은 줄을 빼는 방법이 없습니다. 수량 하한이 1이므로 화면에서 0으로 내려 줄을 지우는 길도 막혀 있습니다. 손님이 메뉴를 잘못 담으면 장바구니를 비울 방법이 없어, 개발자가 동작을 추측해야 합니다. | 장바구니 줄의 수량을 줄이는 방법과 줄을 삭제하는 방법(또는 장바구니 전체 비우기)을 요구사항으로 넣고 통과 기준을 붙이세요. 넣지 않기로 하면 그 이유와 함께 가정이나 범위 제외에 적으세요. | Unresolved |
| R-02 | Major | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > FR3.1, FR4.4 | 줄기 1의 "메뉴 하나를 눌러 바로 주문"(FR3.1)과 줄기 2의 장바구니 주문(FR4.4)이 완성된 앱에서 함께 남는지 정해지지 않았습니다. 메뉴마다 "바로 주문"과 "장바구니 담기" 버튼이 둘 다 있는지, 줄기 2를 만들면 바로 주문이 장바구니로 바뀌는지에 따라 FR3.1의 통과 기준이 최종 앱에서도 유효한지가 달라집니다. 남은 질문의 "화면 구성"은 배치만 다루고 이 동작 질문은 다루지 않습니다. | 줄기 2 완료 뒤에도 바로 주문이 남는지, 장바구니 주문으로 대체되는지를 한 문장으로 정하고, 대체된다면 FR3.1의 통과 기준이 어느 시점까지 적용되는지 적으세요. | Resolved (reviewer) |
| R-03 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > FR1.3, FR5.1, FR6.1 | 실패와 빈 상태는 손님의 주문 결과(FR3.5)에만 정해져 있습니다. 손님 화면의 메뉴 불러오기 실패, 관리자 화면의 목록 불러오기 실패, 상태 변경이 거부되었을 때(FR6.2) 운영자에게 보일 안내, 처리할 주문이 하나도 없을 때의 관리자 화면이 정해지지 않았습니다. | 각 경우에 화면이 무엇을 보여 주는지 요구사항이나 통과 기준으로 넣거나, 정확한 형태는 Functional Design에서 정한다고 가정에 적으세요. | Unresolved |
| R-04 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > FR5.1 | 주문 시각 오름차순 정렬만 정해져 있고, 시각이 같은 주문의 순서가 없습니다. 통과 기준처럼 테이블 1, 2, 3을 빠르게 연달아 주문하면 저장된 시각이 같을 수 있어, 테스트 결과가 실행마다 달라질 수 있습니다. | 시각이 같을 때는 저장된 순서(주문 ID 오름차순 등)로 정렬한다는 규칙을 FR5.1에 더하세요. | Unresolved |
| R-05 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > FR4.2, FR4.4, FR4.5 | 장바구니의 몇 가지 경계가 비어 있습니다. 수량이 이미 99인 메뉴를 다시 담을 때의 동작(FR4.1의 "수량을 늘린다"와 FR4.2가 부딪힘), 주문 실패 시 장바구니를 유지하는지, 새로고침하면 장바구니가 남는지, API가 같은 메뉴가 두 줄로 들어온 주문 요청을 합치는지 거부하는지가 정해지지 않았습니다. | 각 경우의 기대 동작을 FR4 아래에 한 줄씩 적거나, 이유와 함께 가정으로 적으세요. | Resolved (reviewer) |
| R-06 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > FR6.2 | 요구사항은 거부할 상태 변경 다섯 가지(건너뛰기, 되돌리기, 완료 주문 변경, 없는 상태 값, 없는 주문)를 적었지만 통과 기준은 그중 두 가지만 확인합니다. QA가 나머지 세 가지를 확인할 기준이 없습니다. | 통과 기준에 없는 상태 값, 없는 주문, `준비중` → `접수` 되돌리기 요청도 오류 응답을 받고 상태가 그대로라는 확인을 더하세요. | Resolved (reviewer) |
| R-07 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > FR5.1 통과 기준 | 시각이 같으면 테이블 번호 순으로 정렬하는 규칙이 생기면서, "테이블 1, 2, 3 순서로 주문하면 1, 2, 3 순서로 보인다"는 기준은 주문 시각이 아니라 테이블 번호로만 정렬하는 잘못된 구현도 통과시킵니다. Q5에서 사람이 요청한 핵심("먼저 주문한 것 먼저 조리")을 이 기준으로는 확인할 수 없습니다. | 테이블 번호 순서와 주문 순서가 반대인 경우를 기준에 더하세요. 예: 테이블 3이 먼저, 테이블 1이 나중에 주문하면 목록이 테이블 3, 1 순서로 보인다. | New |
| R-08 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > FR3.6 | FR3.6은 장바구니(줄기 2)가 있어야 의미가 있는 동작인데 줄기 1 묶음(FR3) 아래에 있습니다. `IDEA.md`는 줄기 1이 줄기 2에 의존하지 않는다고 정했으므로, Units Generation에서 이 요구사항을 줄기 1 Unit에 넣으면 줄기 1이 장바구니에 의존하게 됩니다. | FR3.6에 "줄기 2에서 구현"이라고 표시하거나 FR4 아래로 옮기세요. 옮긴다면 ID가 바뀌므로 표시만 더하는 쪽이 낫습니다. | New |
| R-09 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > 가정 마지막 항목, FR3.5 | 가정은 "주문 성공과 실패 안내(FR3.5)의 정확한 문구와 형태는 이후 설계에서 정한다"고 하지만, FR3.5와 그 통과 기준은 실패 문구를 "다시 시도해 주세요"로 이미 정했습니다. 두 곳이 서로 다르게 읽힙니다. | 가정을 "실패 문구는 '다시 시도해 주세요'로 정했고, 성공 안내 문구와 안내 형태는 이후 설계에서 정한다"처럼 고치세요. | New |

> R-01 Reviewer note: 줄 삭제는 FR4.6(X 버튼)으로 해결되어 잘못 담은 메뉴를 뺄 수 있게 되었습니다. 남은 것은 수량 줄이기입니다. FR4.2는 "화면은 이 범위를 벗어나게 바꿀 수 없게" 한다고 해 수량을 바꾸는 조작이 있음을 전제하지만, 수량을 줄이거나 직접 입력하는 방법은 어디에도 없습니다. 지금 규칙대로면 스파게티 5개를 4개로 바꾸려면 X로 줄을 지우고 네 번 다시 담아야 합니다. 이것이 의도라면 가정에 한 줄 적고, 아니면 Functional Design에서 정한다고 남은 질문에 적으면 됩니다. 우회 방법이 생겨 Major에서 Minor로 낮췄습니다.

> R-02 Reviewer note: FR3.6이 바로 주문이 줄기 2 뒤에도 남는다고 정했고, 바로 주문 성공 뒤 장바구니를 비운다는 통과 기준도 붙었습니다.

> R-03 Reviewer note: 메뉴 불러오기 실패(FR1.3), 관리자 목록 불러오기 실패(FR5.3), 상태 변경 거부(FR6.2)의 안내는 모두 들어갔습니다. 처리할 주문이 하나도 없을 때 관리자 화면에 무엇이 보이는지만 아직 없습니다. Q6에서 관리자 화면 안내(B)를 고르지 않았으므로 문구는 필요 없지만, 빈 목록을 어떻게 보여 줄지(빈 표, "주문 없음" 한 줄 등)는 Functional Design에서 정한다고 적어 두면 됩니다.

> R-04 Reviewer note: FR5.1에 "시각이 같으면 테이블 번호가 작은 주문이 위"가 더해졌습니다. 그러나 같은 테이블이 같은 시각에 두 번 주문한 경우의 순서는 여전히 없습니다. FR4.9의 통과 기준("테이블 3이 스파게티 1개를 주문하고 곧바로 다시 주문하면 주문 2개가 저장")이 바로 이 경우를 만들므로, 두 주문의 목록 순서가 실행마다 달라질 수 있습니다. 마지막 기준으로 저장 순서(주문 ID 오름차순)를 더하면 끝납니다.

> R-05 Reviewer note: 99개에서 다시 담기(FR4.2, Q7), 주문 실패 시 장바구니 유지(FR4.7, Q8), 새로고침 뒤 유지(FR4.8, Q9), 한 요청 안의 같은 메뉴 합치기(FR4.9, Q10)가 모두 통과 기준과 함께 들어갔습니다.

> R-06 Reviewer note: FR6.2 통과 기준이 다섯 가지 거부 요청을 모두 나열하고 자동 테스트로 확인한다고 적었습니다.

### Summary

수정 요청이 반영되어 이전 Major 두 건(장바구니에서 잘못 담은 줄 빼기, 바로 주문과 장바구니의 관계)이 해결되었고, 개발자와 QA가 되묻지 않고 시작할 수 있는 수준입니다. 남은 것은 모두 Minor입니다. 승인 전에 볼 만한 것은 FR5.1 통과 기준이 "먼저 들어온 주문 먼저"를 실제로 확인하지 못한다는 점과, 같은 테이블이 같은 시각에 두 번 주문할 때의 정렬 순서입니다.
