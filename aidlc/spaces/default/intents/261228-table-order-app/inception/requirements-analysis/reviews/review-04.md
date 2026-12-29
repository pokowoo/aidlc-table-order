## Review

**Verdict:** READY
**Reviewer:** aidlc-product-lead-agent
**Date:** 2026-12-28T07:53:48Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > FR4.1, FR4.2 | 장바구니에 담는 동작(FR4.1)과 수량 범위(FR4.2)만 있고, 담은 수량을 줄이거나 잘못 담은 줄을 빼는 방법이 없습니다. 수량 하한이 1이므로 화면에서 0으로 내려 줄을 지우는 길도 막혀 있습니다. 손님이 메뉴를 잘못 담으면 장바구니를 비울 방법이 없어, 개발자가 동작을 추측해야 합니다. | 장바구니 줄의 수량을 줄이는 방법과 줄을 삭제하는 방법(또는 장바구니 전체 비우기)을 요구사항으로 넣고 통과 기준을 붙이세요. 넣지 않기로 하면 그 이유와 함께 가정이나 범위 제외에 적으세요. | Resolved (reviewer) |
| R-02 | Major | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > FR3.1, FR4.4 | 줄기 1의 "메뉴 하나를 눌러 바로 주문"(FR3.1)과 줄기 2의 장바구니 주문(FR4.4)이 완성된 앱에서 함께 남는지 정해지지 않았습니다. 메뉴마다 "바로 주문"과 "장바구니 담기" 버튼이 둘 다 있는지, 줄기 2를 만들면 바로 주문이 장바구니로 바뀌는지에 따라 FR3.1의 통과 기준이 최종 앱에서도 유효한지가 달라집니다. 남은 질문의 "화면 구성"은 배치만 다루고 이 동작 질문은 다루지 않습니다. | 줄기 2 완료 뒤에도 바로 주문이 남는지, 장바구니 주문으로 대체되는지를 한 문장으로 정하고, 대체된다면 FR3.1의 통과 기준이 어느 시점까지 적용되는지 적으세요. | Resolved (reviewer) |
| R-03 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > FR1.3, FR5.1, FR6.1 | 실패와 빈 상태는 손님의 주문 결과(FR3.5)에만 정해져 있습니다. 손님 화면의 메뉴 불러오기 실패, 관리자 화면의 목록 불러오기 실패, 상태 변경이 거부되었을 때(FR6.2) 운영자에게 보일 안내, 처리할 주문이 하나도 없을 때의 관리자 화면이 정해지지 않았습니다. | 각 경우에 화면이 무엇을 보여 주는지 요구사항이나 통과 기준으로 넣거나, 정확한 형태는 Functional Design에서 정한다고 가정에 적으세요. | Resolved (reviewer) |
| R-04 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > FR5.1 | 주문 시각 오름차순 정렬만 정해져 있고, 시각이 같은 주문의 순서가 없습니다. 통과 기준처럼 테이블 1, 2, 3을 빠르게 연달아 주문하면 저장된 시각이 같을 수 있어, 테스트 결과가 실행마다 달라질 수 있습니다. | 시각이 같을 때는 저장된 순서(주문 ID 오름차순 등)로 정렬한다는 규칙을 FR5.1에 더하세요. | Resolved (reviewer) |
| R-05 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > FR4.2, FR4.4, FR4.5 | 장바구니의 몇 가지 경계가 비어 있습니다. 수량이 이미 99인 메뉴를 다시 담을 때의 동작(FR4.1의 "수량을 늘린다"와 FR4.2가 부딪힘), 주문 실패 시 장바구니를 유지하는지, 새로고침하면 장바구니가 남는지, API가 같은 메뉴가 두 줄로 들어온 주문 요청을 합치는지 거부하는지가 정해지지 않았습니다. | 각 경우의 기대 동작을 FR4 아래에 한 줄씩 적거나, 이유와 함께 가정으로 적으세요. | Resolved (reviewer) |
| R-06 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > FR6.2 | 요구사항은 거부할 상태 변경 다섯 가지(건너뛰기, 되돌리기, 완료 주문 변경, 없는 상태 값, 없는 주문)를 적었지만 통과 기준은 그중 두 가지만 확인합니다. QA가 나머지 세 가지를 확인할 기준이 없습니다. | 통과 기준에 없는 상태 값, 없는 주문, `준비중` → `접수` 되돌리기 요청도 오류 응답을 받고 상태가 그대로라는 확인을 더하세요. | Resolved (reviewer) |
| R-07 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > FR5.1 통과 기준 | 시각이 같으면 테이블 번호 순으로 정렬하는 규칙이 생기면서, "테이블 1, 2, 3 순서로 주문하면 1, 2, 3 순서로 보인다"는 기준은 주문 시각이 아니라 테이블 번호로만 정렬하는 잘못된 구현도 통과시킵니다. Q5에서 사람이 요청한 핵심("먼저 주문한 것 먼저 조리")을 이 기준으로는 확인할 수 없습니다. | 테이블 번호 순서와 주문 순서가 반대인 경우를 기준에 더하세요. 예: 테이블 3이 먼저, 테이블 1이 나중에 주문하면 목록이 테이블 3, 1 순서로 보인다. | Resolved (reviewer) |
| R-08 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > FR3.6 | FR3.6은 장바구니(줄기 2)가 있어야 의미가 있는 동작인데 줄기 1 묶음(FR3) 아래에 있습니다. `IDEA.md`는 줄기 1이 줄기 2에 의존하지 않는다고 정했으므로, Units Generation에서 이 요구사항을 줄기 1 Unit에 넣으면 줄기 1이 장바구니에 의존하게 됩니다. | FR3.6에 "줄기 2에서 구현"이라고 표시하거나 FR4 아래로 옮기세요. 옮긴다면 ID가 바뀌므로 표시만 더하는 쪽이 낫습니다. | Resolved (reviewer) |
| R-09 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > 가정 마지막 항목, FR3.5 | 가정은 "주문 성공과 실패 안내(FR3.5)의 정확한 문구와 형태는 이후 설계에서 정한다"고 하지만, FR3.5와 그 통과 기준은 실패 문구를 "다시 시도해 주세요"로 이미 정했습니다. 두 곳이 서로 다르게 읽힙니다. | 가정을 "실패 문구는 '다시 시도해 주세요'로 정했고, 성공 안내 문구와 안내 형태는 이후 설계에서 정한다"처럼 고치세요. | Resolved (reviewer) |
| R-10 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > FR4.1, FR4.2 통과 기준 | FR4.1은 "수량과 함께 담는다"고 하지만 통과 기준은 한 번 담을 때마다 1개씩 늘어나는 경우만 보여 줍니다. 메뉴를 담을 때 손님이 수량을 골라 한 번에 담을 수 있는지가 정해지지 않았고, 그렇다면 60개 담긴 메뉴에 50개를 더 담는 경우처럼 합이 99를 넘을 때의 동작도 정해지지 않았습니다(FR4.2는 99개에서 1개를 더 담는 경우만 정함). | "담기 한 번은 수량 1을 더하고, 수량은 장바구니의 − / +로 바꾼다"처럼 담기 동작을 FR4.1에 적으세요. 수량을 골라 담게 한다면 합이 99를 넘을 때 99로 맞춘다는 규칙을 FR4.2에 더하세요. | Resolved (reviewer) |
| R-11 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > FR5.1 통과 기준, FR3.2 | 주문 시각은 서버가 주문을 받은 시각이라(FR3.2), "주문 시각이 같은 테이블 5와 테이블 2"나 "같은 시각에 들어온 테이블 3의 주문 두 개"를 테스트가 일부러 만들 방법이 요구사항에 없습니다. 주문 시각을 어느 단위(초, 밀리초)까지 저장하는지도 정해지지 않아, 시각이 같아지는 경우가 얼마나 생기는지도 달라집니다. 통과 기준 자체는 맞지만, 테스트 작성자가 방법을 추측해야 합니다. | 시각이 같은 주문은 저장소 테스트에서 주문 시각을 직접 정해 넣어 확인한다는 점과, 주문 시각의 저장 단위를 가정에 적거나 Functional Design에서 정한다고 남은 질문에 적으세요. | Resolved (reviewer) |
| R-12 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > FR3.1, FR4.1 | 이번 수정으로 메뉴마다 수량을 고르는 칸이 생기지만(FR4.1), 같은 메뉴의 바로 주문은 언제나 수량 1개로 주문합니다(FR3.1). 손님이 수량을 3으로 고른 뒤 바로 주문을 누르면 1개만 주문되어, 손님이 기대한 것과 다른 주문이 운영자에게 갈 수 있습니다. 요구사항 자체는 어긋나지 않지만, 고른 수량이 바로 주문에 쓰이지 않는다는 점이 어디에도 적혀 있지 않습니다. | 승인 전에 둘 중 하나를 정하세요: 바로 주문도 고른 수량으로 주문하게 FR3.1을 바꾸거나, "고른 수량은 담기에만 쓰이고 바로 주문은 언제나 1개"라고 FR3.1 또는 FR4.1에 적고 화면 배치는 Functional Design에서 헷갈리지 않게 정한다고 남은 질문에 더하세요. | New |
| R-13 | Minor | aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md > FR4.1 통과 기준 | 스파게티 60개에 50개를 더 담으면 99개로 맞춰져 손님이 담으려던 11개가 빠지는데, 이때 안내를 보여 주는지가 적혀 있지 않습니다. Q7(B)의 "안내 없이 유지"는 이미 99개인 메뉴에 더 담는 경우만 정했고(FR4.2), 이번에 새로 생긴 "합이 99를 넘는" 경우에도 같은지는 테스트로 확인할 수 없습니다. | FR4.1 통과 기준에 "이때도 따로 안내는 없다"처럼 Q7과 같은 처리를 적거나, 안내를 보여 주려면 그 문구를 정해 적으세요. | New |

> R-10 Reviewer note: FR4.1에 담을 때 수량을 1~99(기본값 1)로 고르는 동작, 같은 메뉴는 고른 수량만큼 더하는 규칙, 합이 99를 넘으면 99로 맞추는 규칙이 들어갔습니다. 통과 기준도 수량 1로 두 번, 수량 3으로 한 번, 60개에 50개 더하기를 다룹니다. FR4.2의 "99개에서 다시 담으면 99 그대로"와도 맞습니다.

> R-11 Reviewer note: FR5.1에 시각이 같은 주문은 저장소 자동 테스트에서 주문 시각을 직접 같은 값으로 넣어 확인한다는 방법과, 테이블 5, 2, 7을 넣어 2, 5, 7 순서를 확인하는 테스트가 적혔습니다. 가정에 주문 시각을 밀리초 단위로 저장한다고 적혀 있어 테스트 작성자가 추측할 부분이 없습니다.

### Summary

R-10과 R-11은 모두 요청대로 고쳐졌고, 새로 생긴 수량 고르기와 같은 시각 정렬 테스트도 통과 기준으로 확인할 수 있습니다. 남은 두 가지는 수량 고르기를 넣으면서 생긴 작은 빈틈(바로 주문에 고른 수량이 쓰이는지, 99로 맞출 때 안내가 있는지)이라 승인을 막지 않지만, 승인 전에 정해 두면 이후 설계에서 다시 묻지 않아도 됩니다.
