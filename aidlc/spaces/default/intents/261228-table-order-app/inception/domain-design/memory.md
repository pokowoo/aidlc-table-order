<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
- 2026-12-28T08:10:00Z — Q2 답의 "버튼 토글 하나로 손님과 관리자 구분"을 AppShell 구성 요소의 화면 전환 토글로 해석; 인증 없이 화면만 오간다. 관리자에서 손님으로 갈 때 마지막 테이블 번호, 처음이면 테이블 1로 가는 동작은 이 단계의 가정으로 ADR-004에 적었다.
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
