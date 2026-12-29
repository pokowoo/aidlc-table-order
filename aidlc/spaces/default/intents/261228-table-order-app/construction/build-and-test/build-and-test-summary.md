# 빌드와 테스트 요약 — Table Order

입력: 세 Unit(`u1-single-order`, `u2-cart-order`, `u3-order-status`)의 `code-generation-plan.md`, `unit-test-instructions.md`, `code-summary.md`. 결과 상세는 `test-results.md`.

## 전체 상태

- 빌드: 성공 (`web/`에서 `vite build`)
- 단위 테스트: 101개 모두 통과 (U1 33, U2 38, U3 30)
- 로컬 실행: API 서버를 띄워 주문 만들기, 상태 변경, 되돌리기 거부, 목록 조회를 확인함
- 준비물: Bun 1.5 이상. 다른 서버나 클라우드는 필요 없다.

## 테스트 종류

- 단위 테스트(`bun test`): 서버 저장소 계층, 서버 API 계층(실제 Express 앱을 띄워 HTTP로 호출), 화면 장바구니 모듈.
- 추가 테스트 안내 파일: 만들지 않았다. 테스트 전략이 Minimal이라 통합, 성능, 보안 안내 파일은 만들지 않는다.
- 화면 자동 테스트: 없다(팀 관행).

## 커버리지 기대치

- 프로젝트 전체와 각 Unit 모두 커버리지 수치 목표가 없다(`classic` 스코프, 팀 관행). 테스트 전략 Minimal에 따라 요구사항마다 확인 가능한 테스트를 두었다.

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| T1-unit-tests | 각 Unit `code-generation-plan.md` `## Testing Contract` | 모든 Unit 테스트 통과 | 101 pass, 0 fail | `test-results.md` 단위 테스트 표 | build-and-test | Met |
| T2-web-build | `team.md` `## Testing Posture` | `vite build` 성공 | 성공 | `test-results.md` 빌드 표 | build-and-test | Met |
| T3-nfr1-local-run | `requirements.md` NFR1, `team.md` `## Deployment` | 로컬에서 API 서버 동작 | 동작함 (Node에서 실제 서버, HTTP 요청) | `test-results.md` 로컬 실행 확인 | build-and-test | Met |
| T4-screens-in-browser | `team.md` `## Deployment` | 브라우저에서 손님 화면과 관리자 화면 동작 | 브라우저로 실행하지 않음 | 없음 | build-and-test | Unverified |
| T5-ci | Testing Contract scope floor | CI 실행 | 해당 없음 | the plan runs no CI Pipeline | ci-pipeline | N/A |

## 준비 상태

- 빌드 준비: 됨
- 테스트 준비: 됨. 서버와 장바구니 모듈의 자동 테스트는 모두 통과한다.
- 실행 준비: 로컬 실행 준비됨. 배포는 하지 않는다(팀 관행).

## 남은 일

- T4: 화면은 실제 브라우저에서 눌러 보지 않았다. 각 Unit의 `unit-test-instructions.md` "로컬 실행 확인" 절차로 사람이 직접 확인할 수 있다.
- NFR1은 어느 Unit의 추적표에도 연결되어 있지 않다. 이 단계에서 T3로 확인했다(`cross-unit-traceability.md`).
- 리뷰에서 나온 작은 지적(추적표 대상 보강, 테스트 이름 하나, 일부 경계 테스트 추가)은 동작에 영향이 없어 그대로 두었다.
- 저장소에 아직 커밋이 없다. 커밋은 사람이 요청할 때 `main`에 한다.
