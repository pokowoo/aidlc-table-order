# 단위 테스트 안내 — U3 u3-order-status

## 준비

- Bun이 설치되어 있어야 한다.
- 의존성은 U1에서 설치한 그대로다. 새로 설치할 것은 없다.

## 이 Unit의 테스트 실행

저장소 루트에서 실행한다. 이 Unit의 테스트 파일 두 개만 대상으로 한다.

```
bun test ./server/tests/status.repository.test.ts ./server/tests/status.api.test.ts
```

- `server/tests/status.repository.test.ts`: 저장소 계층. 주문 한 건 찾기, 조건부 상태 바꾸기(맞으면 바뀜, 다르면 그대로), 완료된 주문이 처리할 주문 목록에서 빠짐.
- `server/tests/status.api.test.ts`: API 계층. RECEIVED에서 PREPARING, COMPLETED로 200. 다섯 가지 거부(건너뛰기 409, 되돌리기 409, 완료 주문 변경 409, `CANCELLED` 400 `INVALID_STATUS`, 없는 주문 404)와 같은 상태 409, 각 거부 뒤 상태 그대로. 형태 오류 400 `INVALID_REQUEST`. 검증 순서. 500 `INTERNAL_ERROR`.

테스트는 메모리 DB(`:memory:`)를 쓰므로 서버를 따로 띄울 필요가 없다.

## 이전 Unit 테스트와 함께 실행

```
bun test ./server/tests/repository.test.ts ./server/tests/api.test.ts ./server/tests/status.repository.test.ts ./server/tests/status.api.test.ts ./web/tests/cart.test.ts
```

## 화면 확인 (자동 테스트 없음)

`web/` 폴더에서:

```
bun run build
```

빌드가 오류 없이 끝나면 통과다.

## 로컬 실행 확인 (참고)

1. `server/`에서 `bun run start`, `web/`에서 `bun run dev`
2. 손님 화면 `/table/3`에서 스파게티를 주문한다
3. `/admin`에서 새로고침 → 테이블 3 주문이 "접수"이고 "준비중으로" 버튼이 있다
4. "준비중으로" → 상태가 "준비중", 버튼이 "완료로"로 바뀐다
5. "완료로" → 그 주문이 목록에서 빠진다. 새로고침해도 보이지 않는다
6. 거부 안내: 관리자 화면 탭 두 개를 연다. 한 탭에서 접수 주문을 "준비중으로" 바꾼 뒤, 다른 탭에서 같은 주문의 "준비중으로"를 누른다 → "다시 시도해 주세요"가 보이고 그 탭의 상태는 그대로다
7. 서버를 끈 채 상태 버튼을 누른다 → "다시 시도해 주세요", 상태 그대로
