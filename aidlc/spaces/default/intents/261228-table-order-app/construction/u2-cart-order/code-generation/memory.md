<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
- 2026-12-28: GuestPage가 window.localStorage를 바로 넘기지 않고 호출 때 읽는 browserStorage 객체를 넘긴다. 저장소가 막힌 브라우저에서 window.localStorage 접근 예외가 loadCart의 try 밖에서 나지 않게 하려는 것이다. addLine은 새 줄 수량도 1~99로 맞추고, cart.ts가 MIN_QUANTITY와 MAX_QUANTITY를 내보낸다. 데이터 요소 추가는 없다.
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
