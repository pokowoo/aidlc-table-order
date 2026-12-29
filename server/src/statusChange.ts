import { ApiError } from "./errors";
import type { OrderStatus } from "./types";

const ORDER_STATUSES: readonly OrderStatus[] = ["RECEIVED", "PREPARING", "COMPLETED"];

/** 허용하는 변경은 RECEIVED에서 PREPARING, PREPARING에서 COMPLETED 두 가지뿐이다 (BR13.5). */
const NEXT_STATUS: Record<OrderStatus, OrderStatus | null> = {
  RECEIVED: "PREPARING",
  PREPARING: "COMPLETED",
  COMPLETED: null,
};

export type StatusChangeResult =
  | { ok: true; orderId: number; status: OrderStatus }
  | { ok: false; error: ApiError };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

function fail(code: ApiError["code"], message: string): StatusChangeResult {
  return { ok: false, error: new ApiError(400, code, message) };
}

/** 경로 값이 0으로 시작하지 않는 1 이상의 안전한 정수 모양이면 그 수를, 아니면 null (BR13.1). */
function parseOrderId(param: string): number | null {
  if (!/^[1-9][0-9]*$/.test(param)) return null;
  const orderId = Number(param);
  return Number.isSafeInteger(orderId) ? orderId : null;
}

/**
 * 상태 변경 요청을 BR13.1 → BR13.2 → BR13.3 순서로 검증한다.
 * 처음 걸린 오류 하나만 돌려주거나, 주문 번호와 요청 상태를 돌려준다.
 */
export function validateStatusChange(orderIdParam: string, body: unknown): StatusChangeResult {
  // BR13.1 주문 번호 모양
  const orderId = parseOrderId(orderIdParam);
  if (orderId === null) return fail("INVALID_REQUEST", "주문 번호는 1 이상의 정수여야 합니다");

  // BR13.2 status 형태
  if (!isPlainObject(body)) return fail("INVALID_REQUEST", "요청 본문은 JSON 객체여야 합니다");
  const { status } = body;
  if (typeof status !== "string" || status === "") {
    return fail("INVALID_REQUEST", "status는 비어 있지 않은 문자열이어야 합니다");
  }

  // BR13.3 상태 값
  if (!isOrderStatus(status)) return fail("INVALID_STATUS", "status는 RECEIVED, PREPARING, COMPLETED 중 하나여야 합니다");

  return { ok: true, orderId, status };
}

/** from에서 to로 한 단계 앞으로 가는 변경인지 (BR13.5). 같은 상태, 건너뛰기, 되돌리기는 false. */
export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return NEXT_STATUS[from] === to;
}
