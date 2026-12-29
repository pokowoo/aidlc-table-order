<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
- 2026-12-28T11:06:00Z — 리뷰 Minor 4건을 Code Generation 계획에서 다룬다; 검증 순서는 계약 표 순서(수량 합 99 초과를 메뉴 존재보다 먼저), 깨진 JSON은 400 INVALID_REQUEST, 없는 /api 경로는 404 오류 본문, 주문 시각은 API 계층이 정해 저장소에 넘김, 불러오기 실패 때는 빈 목록 문구를 숨김.
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
