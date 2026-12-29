# 팀 배정 — Table Order

Bolt는 작업 단위(Unit) 하나 이상을 설계부터 코드와 테스트까지 끝내는 한 번의 만들기 묶음이다. 이 문서는 각 Bolt를 누가 만들지 계획한다. 팀 구성 단계(team-formation)는 이번 계획에서 건너뛰었으므로, 모든 Bolt를 AI 개발자(aidlc-developer-agent)가 만드는 것으로 계획한다. 사람은 각 단계의 질문에 답하고 승인한다.

입력: `bolt-plan.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/units-generation/unit-of-work.md`, `aidlc/spaces/default/intents/261228-table-order-app/inception/practices-discovery/team-practices.md`(혼자 로컬 작업).

| Bolt | 담는 Unit | 만드는 쪽 | 사람의 역할 |
|---|---|---|---|
| B1 | U1 `u1-single-order` | AI 개발자 | Functional Design 답변과 승인, 코드 계획 승인, Unit 확인 |
| B2 | U2 `u2-cart-order` | AI 개발자 | 같음 |
| B3 | U3 `u3-order-status` | AI 개발자 | 같음 |

- 팀이 하나뿐이므로 여러 팀의 일정을 맞추는 표(Program Board)는 필요 없다.
- 세 Bolt는 차례로 진행하므로 같은 시간에 두 Bolt를 만들지 않는다.

## Sources

- `aidlc/spaces/default/intents/261228-table-order-app/inception/delivery-planning/bolt-plan.md` — B1~B3
- `aidlc/spaces/default/intents/261228-table-order-app/inception/practices-discovery/team-practices.md` — 혼자 로컬에서 작업
