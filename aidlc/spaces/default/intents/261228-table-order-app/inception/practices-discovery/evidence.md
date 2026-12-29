# 근거 기록

> 리드: `aidlc-pipeline-deploy-agent`. Collaborators 스위치가 꺼져 있어 지원 에이전트(quality, developer, devsecops) 검토와 기여 파일은 없다. 리드 초안과 인터뷰 답변으로 최종본을 만들었다.

## 살펴본 자료

| 자료 | 확인한 내용 |
|---|---|
| `IDEA.md` | 기술(Bun, Express REST API, `bun:sqlite`, React(Vite) 앱 하나, `bun test`), 로컬 전용 실행, 기능 줄기 1을 가장 얇은 끝-끝 버전으로 먼저 만들고 확인하는 순서, 제외 범위(결제, 배포, CI 파이프라인, 인프라 설계, 성능·보안·확장성 목표), 깊이와 테스트 전략 `minimal` |
| `aidlc/spaces/default/memory/org.md` | 다섯 영역의 프레임워크 기본값: 트렁크 기반·`main`·squash-merge·pull request, 스코프에 따른 walking skeleton, test-after 기본 방법론, 머지 시 스테이징 배포, 프로젝트 린터 설정 우선 |
| `aidlc/spaces/default/memory/team.md` | 템플릿 주석만 있음. 확인된 팀 관행이 없으므로 재실행이 아니다 |
| `aidlc/spaces/default/intents/261228-table-order-app/aidlc-state.md` (초안 단계) | Project Type `Greenfield`, Scope `classic`, Depth `Minimal`, Test Strategy `Minimal`, Construction Iteration `unit-major`, Construction Execution `serial`, Guard Policy `off` |
| `.kiro/scopes/aidlc-classic.md` (초안 단계) | `skeleton: off` |
| `git status --short --branch` (초안 단계) | `No commits yet on master`. 추적되지 않은 파일만 있음. 원격 저장소 정보 없음 |
| 작업 공간 | 애플리케이션 코드, `package.json`, 린터·포매터 설정, CI 설정이 없음 |
| `practices-discovery-questions.md` | 다섯 질문 모두 답변됨(아래 표) |
| `aidlc engine now` | 초안 `2026-12-28T06:19:43Z`, 최종 통합 `2026-12-28T06:42:02Z` |

## 추론한 내용 (초안 단계)

- **Way of Working**: 1인 로컬 작업이고 원격 저장소가 없으므로 트렁크 기반 방식과 직접 반영이 가장 단순하다고 보았다.
- **Walking Skeleton**: `IDEA.md`의 "가장 얇은 버전을 먼저 구현하고 확인한다"는 walking skeleton과 같은 내용이지만, `classic` 스코프가 `skeleton: off`라서 확인 절차를 켤지는 사람이 정해야 한다고 보았다.
- **Testing Posture**: `IDEA.md`가 방법론을 정하지 않아 `org.md`의 test-after를 제안했다.
- **Deployment**: `IDEA.md` 제외 범위에 배포와 CI 파이프라인이 있어 `org.md`의 스테이징 배포 기본값은 맞지 않는다고 보았다.
- **Code Style**: 설정 파일이 없고 `IDEA.md`도 도구를 정하지 않아 새 도구 설치는 제안하지 않았다.

## 인터뷰 결정

| 질문 | 고른 답 | 반영한 내용 |
|---|---|---|
| Q1 작업 브랜치와 반영 방식 | A. 브랜치 이름을 `main`으로 바꾸고, 변경을 `main`에 직접 반영 | `- **Integration branch**: main`, `- **Changes reach main**: by direct push`. pull request는 쓰지 않는다 |
| Q2 배포 | A. 배포 없이 로컬에서만 실행, 완료 확인은 로컬 빌드와 실행 | `## Deployment`를 "배포하지 않음, 로컬 빌드·실행으로 완료 확인"으로 확정 |
| Q3 얇은 전체 흐름 먼저 만들기 | B. 기능 줄기 1을 먼저 만들되, 별도 확인 승인 없이 이어서 진행 | walking skeleton 확인 절차를 운영하지 않는다(`skeleton: off`와 같음). 기능 줄기 1을 먼저 만드는 것은 구현 순서일 뿐이다 |
| Q4 코드 스타일 | A. TypeScript, 포매터와 린터는 추가하지 않음 | 변수·함수 camelCase, 컴포넌트·타입 PascalCase |
| Q5 테스트 방식과 순서 | B. 테스트 먼저(TDD) | `- **Methodology**: tdd`. 계층마다 실패하는 `bun test` 테스트를 먼저 쓰고 통과하도록 구현한다. 최소 테스트 전략과 화면 테스트 도구 미추가는 그대로 둔다 |

## 절대 제약 판단

어떤 답변도 프로젝트에 영구히 남길 절대 제약으로 말하지 않았다. 초안에서 후보로 적었던 "로컬에서만 실행", "CI 파이프라인과 인프라 설계를 만들지 않음", "기능 줄기 1을 먼저 확인한 뒤 2와 3 진행"은 이번 작업의 범위 조건과 작업 방식으로만 반영했고, `discovered-rules.md`의 `## Mandated`와 `## Forbidden`은 `None.`으로 두었다. 특히 Q3의 답으로 세 번째 후보의 "확인한 뒤"는 더 이상 해당하지 않는다.

## 남은 불확실성

- **브랜치 이름 변경**: 저장소는 아직 `master` 브랜치이고 커밋이 없다. 이번 단계에서는 이름을 바꾸지 않았다. 첫 커밋 전에 사람이나 오케스트레이터가 `master`를 `main`으로 바꿔야 `## Way of Working`의 `main`과 실제 저장소가 맞는다.
- **기능 줄기 1 검증 명령**: 초안에서 질문 후보로 적었던 skeleton 검증 명령은 Q3 답으로 skeleton 확인 절차가 없어져 이 단계에서 정하지 않는다. 로컬 빌드·실행 확인은 Build and Test에서 다룬다.
- **원격 저장소**: 나중에 원격 저장소를 붙이면 변경 반영 방식(직접 반영 또는 pull request)을 다시 정해야 할 수 있다.
- **진행 순서**: `IDEA.md`는 `requirements-analysis` 다음에 `practices-discovery`를 적었지만, 이 작업의 계획은 `practices-discovery`를 먼저 실행한다. 이번 단계의 결과에는 영향이 없다.
