/** 계약(contract-summary.md)의 오류 코드 목록. */
export type ErrorCode =
  | "INVALID_REQUEST"
  | "INVALID_TABLE_NUMBER"
  | "EMPTY_ORDER"
  | "INVALID_QUANTITY"
  | "MENU_NOT_FOUND"
  | "INVALID_STATUS"
  | "ORDER_NOT_FOUND"
  | "INVALID_STATUS_TRANSITION"
  | "INTERNAL_ERROR";

/** 규칙 오류. 오류 처리기가 { error: { code, message } } 본문과 status로 바꾼다. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}
