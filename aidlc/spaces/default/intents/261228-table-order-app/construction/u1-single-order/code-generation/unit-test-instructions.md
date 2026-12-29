# 단위 테스트 안내 — U1 u1-single-order

## 준비

- Bun이 설치되어 있어야 한다.
- 의존성 설치(처음 한 번): `server/`와 `web/` 폴더에서 각각 `bun install`.

## 이 Unit의 테스트 실행

저장소 루트에서 실행한다. 이 Unit의 테스트 파일 두 개만 대상으로 한다.

```
bun test ./server/tests/repository.test.ts ./server/tests/api.test.ts
```

- `server/tests/repository.test.ts`: 저장소 계층. 기본 메뉴 넣기(한 번만), 메뉴 순서, 주문과 항목 저장(당시 이름과 가격, 한 번에 저장), 처리할 주문 목록의 완료 제외와 정렬 세 기준.
- `server/tests/api.test.ts`: API 계층. C1 메뉴 목록, C2 주문 만들기 성공(총액, 요청 가격 무시, 같은 메뉴 합치기, 주문끼리 합치지 않음)과 오류 코드(`INVALID_REQUEST`, `INVALID_TABLE_NUMBER`, `EMPTY_ORDER`, `INVALID_QUANTITY`, `MENU_NOT_FOUND`), 오류 시 저장 안 됨, 검증 순서, C3 목록, 500 `INTERNAL_ERROR`, 없는 `/api` 경로 404.

테스트는 메모리 DB(`:memory:`)를 쓰므로 파일이나 서버를 따로 준비할 필요가 없다.

## 화면 확인 (자동 테스트 없음)

`web/` 폴더에서:

```
bun run build
```

빌드가 오류 없이 끝나면 통과다.

## 로컬 실행 확인 (참고)

1. `server/`에서 `bun run start` (API 서버, 포트 3000)
2. `web/`에서 `bun run dev` (화면, 포트 5173)
3. `http://localhost:5173/table/3`에서 스파게티 주문 → "주문이 완료되었습니다"
4. 토글로 `/admin`에 가서 새로고침 → 테이블 3의 스파게티 1개, 10,000원, 접수 상태 주문이 보인다
