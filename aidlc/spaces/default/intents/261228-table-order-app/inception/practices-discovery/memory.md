<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
- 2026-12-28T06:42:02Z: Q3 답 B(기능 줄기 1을 먼저 만들되 확인 승인 없이 진행)를 walking skeleton 확인 절차를 운영하지 않는 것(`skeleton: off`와 같음)으로 해석하고, 줄기 1 우선은 구현 순서로만 `team-practices.md`에 적었다.
- 2026-12-28T06:19:43Z: IDEA.md의 "기능 줄기 1을 가장 얇은 끝-끝 버전으로 먼저" 문장을 walking skeleton 관행으로 읽었다. classic 스코프는 skeleton: off라 확인 절차를 켤지는 인터뷰 질문으로 남겼다.
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
- 2026-12-28T06:19:43Z: 저장소는 커밋 없는 master 브랜치인데 org.md 기본값은 main이다. 초안은 main으로 두고 이름 변경 여부를 인터뷰에서 묻는다.
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
