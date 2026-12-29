<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
- 2026-12-29: 요구사항과 계약 C4가 U3 동작을 모두 정해 두어 사람에게 물을 질문이 없었다. 상태 변경이 성공하면 목록을 다시 부르지 않고 응답의 주문으로 그 줄을 바꾸며, 완료면 목록에서 뺀다(FR6.3, 버튼을 누른 결과이므로 자동 갱신 금지 BR6.2와 맞음). 동시 요청을 막으려고 지금 상태가 확인한 값일 때만 바꾸는 조건부 변경을 쓴다.
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
