<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
- 2026-12-28: API Red에서 JSON이 아닌 본문 테스트 1개는 U1의 express.json 해석 오류 처리 덕분에 처음부터 통과했다. C4에서도 그 동작을 지키는 회귀 테스트로 두었다(Red 1 pass, 22 fail).
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
- 2026-12-28: API 테스트에 경로 -1(리뷰 지적 2의 값)과 조건부 변경이 null일 때 409 테스트를, 저장소 테스트에 다른 주문은 그대로인지 확인하는 테스트를 더했다. 이미 설치된 tsc로 noEmit 타입 검사를 한 번 실행했다(web, server 모두 오류 없음).
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
