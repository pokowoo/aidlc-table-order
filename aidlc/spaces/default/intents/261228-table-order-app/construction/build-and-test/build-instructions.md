# 빌드 안내 — Table Order

입력: `construction/u1-single-order/code-generation/`, `construction/u2-cart-order/code-generation/`, `construction/u3-order-status/code-generation/`의 `code-generation-plan.md`, `unit-test-instructions.md`, `code-summary.md`.

## 준비

- Bun 1.5 이상 (이 컴퓨터: Bun 1.5.0)
- 다른 런타임, 데이터베이스 서버, 클라우드 계정은 필요 없다. 저장소는 `bun:sqlite` 파일 하나다.

## 의존성 설치

```
cd server
bun install
cd ../web
bun install
```

## 환경 설정

| 변수 | 기본값 | 쓰는 곳 |
|---|---|---|
| `PORT` | `3000` | API 서버 포트 |
| `DB_PATH` | `server/data/table-order.sqlite` | SQLite 파일 경로. 폴더가 없으면 서버가 만든다 |

비밀 값은 없다. 기본 메뉴(스파게티 10,000원, 리조또 20,000원, 스테이크 30,000원)는 서버가 처음 뜰 때 넣는다.

## 빌드

- 서버: 따로 빌드하지 않는다. Bun이 TypeScript를 바로 실행한다.
- 화면: `web/`에서 `bun run build` (Vite). 결과는 `web/dist/`.

## 실행

1. `server/`에서 `bun run start` (API, 포트 3000)
2. `web/`에서 `bun run dev` (화면, 포트 5173, `/api`를 3000으로 넘김)
3. 손님 화면 `http://localhost:5173/table/3`, 관리자 화면 `http://localhost:5173/admin`

## 빌드 확인

- `web/`에서 `bun run build`가 오류 없이 끝난다.
- 서버를 띄운 뒤 `GET /api/menus`가 메뉴 3개를 돌려준다.

## 문제 해결

- 포트가 이미 쓰이면 `PORT`로 다른 포트를 지정한다. 화면 개발 서버의 프록시 대상(`web/vite.config.ts`)도 같은 포트로 맞춘다.
- 데이터를 처음 상태로 되돌리려면 서버를 끈 뒤 `server/data/` 안의 SQLite 파일을 지운다.
- 화면에서 "다시 시도해 주세요"만 보이면 API 서버가 떠 있는지 확인한다.
