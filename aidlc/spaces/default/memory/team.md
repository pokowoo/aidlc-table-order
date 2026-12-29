# Team-Level Rules

> This team's affirmed practices and corrections. Loaded after `org.md` as
> strict-additive guidance.
> Populated by the practices-discovery affirmation gate. Edit at the gate,
> not directly.

## Way of Working

우리는 혼자 로컬에서 작업하고, `main` 브랜치 하나에 작업을 모으는 트렁크 기반 방식을 쓴다. 원격 저장소와 리뷰어가 없으므로 pull request는 쓰지 않고, 변경은 `main`에 바로 커밋한다. 오래 사는 기능 브랜치나 `develop` 같은 별도 통합 브랜치는 두지 않는다.

- **Integration branch**: main
- **Changes reach main**: by direct push
- 첫 커밋 전에 지금의 `master` 브랜치 이름을 `main`으로 바꾼다. 저장소에 아직 커밋이 없으므로 이름을 바꿔도 잃는 것이 없다.
- AI-DLC가 Construction 중 Bolt용 작업 브랜치를 만들면, 각 Bolt는 `main`에 Bolt 이름으로 된 커밋 하나로 squash-merge한다.
- 사람이 요청한 커밋은 지금 있는 브랜치에 그대로 들어간다. 사람이 요청하지 않으면 AI-DLC가 브랜치를 따로 만들지 않는다.

## Walking Skeleton

우리는 walking skeleton 확인 절차를 운영하지 않는다. 첫 Unit을 끝까지 만든 뒤 따로 검증 명령을 돌려 승인받는 skeleton 확인 단계는 없으며, 이 작업의 `classic` 스코프 설정 `skeleton: off`와 같다.

- 구현 순서로만 기능 줄기 1(메뉴 보고 한 개 주문하기)을 먼저 만든다. 이것은 작업 순서일 뿐이며 별도의 확인·승인 단계를 뜻하지 않는다.
- 기능 줄기 1이 끝나면 멈추지 않고 이어서 기능 줄기 2(장바구니)와 3(주문 상태 변경)을 만든다.
- 기능 줄기 1의 동작 확인(손님 화면에서 주문한 뒤 관리자 화면을 새로고침하면 테이블 번호와 함께 주문이 보이는지)은 이 단계의 승인 절차가 아니라 Build and Test의 로컬 빌드·실행 확인에서 한다.

## Testing Posture

우리는 테스트를 먼저 쓰는 TDD로 일하고, `IDEA.md`가 정한 최소 테스트 전략 안에서 핵심 흐름만 테스트한다.

- **Methodology**: tdd
- **Methodology evidence**: 인터뷰 Q5에서 "B. 테스트 먼저(TDD): 계층마다 실패하는 테스트를 먼저 쓰고, 그 테스트를 통과하도록 구현합니다"를 골랐다. `org.md`의 기본값 test-after 대신 이 방식을 팀 관행으로 확인했다.
- **Ordering**: 테스트 가능한 각 계층(저장소, API)마다 실패하는 `bun test` 테스트를 먼저 작성해 실패를 확인한 뒤, 그 테스트가 통과하도록 구현하고 나서 다음 계층으로 넘어간다.
- 도구: 테스트 실행기는 `bun test` 하나만 쓴다.
- 범위: 테스트 전략은 `Minimal`이다. 저장소와 API의 핵심 흐름(메뉴 조회, 주문 생성, 주문 목록 조회, 주문 상태 변경)을 테스트한다.
- 화면: React 화면 자동 테스트 도구는 추가하지 않는다. 화면은 Vite 빌드 성공과 로컬 실행으로 확인한다.
- 커버리지: `classic` 스코프는 새 테스트 하한선을 더하지 않으며, 커버리지 수치 목표는 두지 않는다.
- 회귀: 기존 테스트는 항상 통과 상태를 유지한다.
- CI: CI 파이프라인은 만들지 않는다. 테스트는 로컬에서 실행한다.

## Guard Policy

<!-- Affirmed by the team. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless project.md or the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

우리는 배포하지 않는다. 앱은 로컬에서만 실행한다.

- 스테이징·프로덕션 환경, 배포 파이프라인, 인프라 설계는 이번 작업 범위 밖이다.
- 완료 확인은 로컬 빌드와 실행으로 한다: API 서버를 Bun으로 띄우고, React(Vite) 앱을 빌드·실행해 손님 화면(`/table/<번호>`)과 관리자 화면(`/admin`)이 동작하는지 확인한다.
- 메뉴 초기 데이터는 앱이 처음 뜰 때 넣는다. 별도 마이그레이션 도구는 두지 않는다.

## Code Style

우리는 TypeScript로 작성하고, 포매터와 린터는 추가하지 않는다.

- 언어: TypeScript. Bun과 Vite가 모두 TypeScript를 바로 지원한다.
- 포매터·린터: Prettier, ESLint 같은 도구는 들이지 않는다. 최소 범위에 맞춰 설치 도구를 늘리지 않는다.
- 이름 규칙: 변수와 함수는 camelCase, React 컴포넌트와 타입은 PascalCase를 쓴다.
## Forbidden

<!-- Team-specific forbidden patterns -->

## Mandated

<!-- Team-specific mandates -->

## Corrections

<!-- Self-learning loop appends here. -->
