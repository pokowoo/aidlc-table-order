# 위험과 순서 근거 — Table Order

Bolt는 작업 단위(Unit) 하나 이상을 설계부터 코드와 테스트까지 끝내는 한 번의 만들기 묶음이다. 이 문서는 Bolt 순서 B1(U1) → B2(U2) → B3(U3)의 이유를 적는다.

입력: `bolt-plan.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work-dependency.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/requirements-analysis/requirements.md`.

## 쓴 기준

- **기반 먼저(Foundation first)**와 **위험 먼저(Boehm의 위험 우선)**: U1은 서버 틀, 저장소, 계약 C1~C3, 화면 틀을 모두 만든다. U2와 U3이 그 위에 올라가므로 U1을 먼저 만든다. 이 순서는 IDEA.md("가장 얇은 버전을 먼저 구현하고 확인한다")와 Unit 의존 관계가 정한 것과 같다.
- **U2와 U3 사이**: 둘은 서로 의존하지 않아 어느 쪽이 먼저여도 된다. 사람은 동시에 만들지 않고 U1 → U2 → U3 차례로 하기로 했다(Q1, "폭포수답게 1번하자"). IDEA.md의 줄기 번호 순서와 같다.
- 점수 매기기 모델(WSJF, 가치와 시급함을 크기로 나눈 점수)은 쓰지 않았다. Unit이 세 개이고 순서가 의존 관계와 사람의 답으로 이미 정해졌기 때문이다.
- Unit 의존 관계의 순서에서 벗어난 곳은 없다.

## 위험

| 위험 | 가능성 | 영향 | 줄이는 방법 |
|---|---|---|---|
| U1 범위가 커서(서버 틀, 계약 세 개, 화면 틀, 화면 두 개) B1이 길어짐 | 중간 | 중간 | 저장소 → API → 화면 틀 → 손님 화면 → 관리자 화면 순서로 계층마다 테스트를 먼저 쓰고 하나씩 끝낸다 |
| U2, U3이 U1의 파일(라우트 등록, 관리자 화면)을 고치며 U1 테스트를 깸 | 낮음 | 중간 | 차례 진행이라 동시 충돌은 없다. Unit이 끝날 때마다 `bun test` 전체를 돌려 앞 Unit 테스트가 통과하는지 확인한다 |
| 서버가 꺼졌을 때 화면이 "다시 시도해 주세요"를 보여 주지 못함 | 중간 | 낮음 | 계약에 2xx가 아니거나 서버에 닿지 못하면 실패로 다룬다고 정했다. Build and Test에서 서버를 끈 채로 확인한다 |
| 저장소가 아직 `master` 브랜치 | 높음 | 낮음 | 첫 커밋 전에 `main`으로 바꾼다(`team-practices.md`) |
| 화면 자동 테스트가 없어 화면 동작은 손으로 확인해야 함 | 높음 | 낮음 | 팀 관례로 받아들였다. Build and Test의 로컬 실행에서 IDEA.md 완료 기준을 차례로 확인한다 |

## Sources

- `aidlc/spaces/default/intents/261228-table-order-app/inception/delivery-planning/delivery-planning-questions.md` — Q1
- `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work-dependency.md` — 의존 관계와 통합 지점
- `aidlc/spaces/default/intents/261228-table-order-app/inception/contract-design/contract-summary.md` — 실패 판단 규칙
- `IDEA.md` — 줄기 1 먼저
