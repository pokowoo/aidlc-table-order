# Units Generation 질문

작업 단위(Unit)는 IDEA.md의 "작업은 기능 줄기 세 개로 나눈다. 줄기마다 API와 화면을 함께 담는다"를 그대로 따른다. 줄기 1은 메뉴 보고 한 개 주문하기, 줄기 2는 장바구니로 여러 개 주문하기, 줄기 3은 주문 상태 바꾸기이고, 줄기 2와 3은 줄기 1에만 의존한다. 이 나눔은 문서가 정했으므로 묻지 않는다. 남은 것은 실행 형태 하나이다.

## Q1. [릴리스 엔지니어] 서버와 화면을 실행하는 형태

앱은 Express API 서버 하나와 React(Vite) 화면 앱 하나로 이루어진다. 로컬에서만 실행한다(`team-practices.md`). 두 부분을 한 저장소에 어떻게 두고 어떻게 띄울지 정해야 한다. 이 결정은 서버 시작 처리(Express 앱, `bun:sqlite` 연결과 테이블 만들기, 기본 메뉴 넣기 호출, 오류 응답 변환)를 줄기 1 Unit에 넣는 방식에도 쓰인다.

A. (Recommended) 한 저장소에 `server/`와 `web/` 두 폴더를 둔다. 개발할 때는 Bun으로 API 서버를, Vite로 화면 개발 서버를 따로 띄우고, Vite가 `/api` 요청을 API 서버로 넘긴다. 확인할 때는 `bun test`, Vite 빌드, 두 서버 실행으로 확인한다.
B. 한 저장소에 두 폴더를 두되, Express 서버가 Vite로 빌드한 화면 파일도 함께 제공해 한 프로세스로 띄운다. 띄우는 명령은 하나지만 화면을 고칠 때마다 다시 빌드해야 한다.
X. Other (please specify)

[Answer]: A

## 나눔 계획 승인

- 나누는 기준: 기능 줄기(IDEA.md), 줄기마다 API와 화면을 함께 담는다.
- Unit 3개: U1 `u1-single-order`(줄기 1, 서버 시작 처리와 화면 틀 포함), U2 `u2-cart-order`(줄기 2), U3 `u3-order-status`(줄기 3).
- 의존: U2와 U3은 U1에만 의존하고, 서로는 의존하지 않는다.
- 종류(kind): 세 Unit 모두 화면과 API를 함께 담는 줄기라 하나의 종류로 정하지 않고 비워 둔다. 그래서 Construction에서 모든 설계 산출물(업무 규칙, 데이터, 화면 구성 요소)을 받는다.
- 실행 형태: 한 저장소의 `server/`와 `web/`, Bun API 서버와 Vite 개발 서버를 따로 띄우고 Vite가 `/api`를 넘긴다.

A. Approve Plan
B. Revise Plan
X. Other (please specify)

[Answer]: A
