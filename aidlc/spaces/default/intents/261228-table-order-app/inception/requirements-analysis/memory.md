<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
- 2026-12-28T07:04:48Z — Q5 답변을 완료 제외 한 목록, 주문 시각 오름차순으로 해석; 사람이 C를 고르면서 "먼저 주문한거 먼저 조리 할 수 있게 역순으로" 달라고 했다. 선택지 C의 "최신 주문이 위" 정렬을 뒤집어 FR5.1에 반영했다.
- 2026-12-28T07:04:48Z — 총액 서버 계산(FR3.3)과 없는 메뉴 거부(FR3.4)를 IDEA.md의 총액 저장 요구에서 도출; 클라이언트가 보낸 가격을 믿지 않아야 총액이 저장된 메뉴 가격과 일치한다. 출처는 IDEA.md 데이터 절이다.
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
