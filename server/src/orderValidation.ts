import { ApiError } from "./errors";
import type { Menu } from "./types";

export const MAX_QUANTITY = 99;

export type ValidatedLine = { menu: Menu; quantity: number };

export type ValidationResult =
  | { ok: true; tableNumber: number; lines: ValidatedLine[] }
  | { ok: false; error: ApiError };

type RawItem = { menuId: number; quantity: number };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRawItem(value: unknown): value is RawItem {
  return isPlainObject(value) && typeof value.menuId === "number" && typeof value.quantity === "number";
}

function fail(code: ApiError["code"], message: string): ValidationResult {
  return { ok: false, error: new ApiError(400, code, message) };
}

/** 같은 menuId 줄을 처음 나온 순서대로 한 줄로 합친다 (BR2.6). */
function mergeLines(items: RawItem[]): RawItem[] {
  const merged = new Map<number, RawItem>();
  for (const item of items) {
    const existing = merged.get(item.menuId);
    if (existing) existing.quantity += item.quantity;
    else merged.set(item.menuId, { menuId: item.menuId, quantity: item.quantity });
  }
  return [...merged.values()];
}

/**
 * 주문 만들기 요청을 BR2.1 → BR2.2 → BR2.3 → BR2.4 → BR2.6 → BR2.5 순서로 검증한다.
 * 처음 걸린 오류 하나만 돌려주거나, 합친 항목과 저장된 메뉴 정보를 돌려준다.
 */
export function validateOrderRequest(
  body: unknown,
  findMenusByIds: (ids: number[]) => Menu[],
): ValidationResult {
  // BR2.1 형태
  if (!isPlainObject(body)) return fail("INVALID_REQUEST", "요청 본문은 JSON 객체여야 합니다");
  const { tableNumber, items } = body;
  if (typeof tableNumber !== "number") return fail("INVALID_REQUEST", "tableNumber는 숫자여야 합니다");
  if (!Array.isArray(items)) return fail("INVALID_REQUEST", "items는 배열이어야 합니다");
  if (!items.every(isRawItem)) {
    return fail("INVALID_REQUEST", "각 항목에는 숫자 menuId와 quantity가 있어야 합니다");
  }

  // BR2.2 테이블 번호
  if (!Number.isInteger(tableNumber) || tableNumber < 1) {
    return fail("INVALID_TABLE_NUMBER", "테이블 번호는 1 이상의 정수여야 합니다");
  }

  // BR2.3 빈 주문
  if (items.length === 0) return fail("EMPTY_ORDER", "주문 항목이 없습니다");

  // BR2.4 항목 수량
  const isValidQuantity = (q: number) => Number.isInteger(q) && q >= 1 && q <= MAX_QUANTITY;
  if (!items.every((item) => isValidQuantity(item.quantity))) {
    return fail("INVALID_QUANTITY", `수량은 1~${MAX_QUANTITY}의 정수여야 합니다`);
  }

  // BR2.6 같은 메뉴 합치기와 합 99 초과
  const merged = mergeLines(items);
  if (merged.some((line) => line.quantity > MAX_QUANTITY)) {
    return fail("INVALID_QUANTITY", `같은 메뉴의 수량 합은 ${MAX_QUANTITY}를 넘을 수 없습니다`);
  }

  // BR2.5 메뉴 존재
  const menus = new Map(findMenusByIds(merged.map((line) => line.menuId)).map((m) => [m.menuId, m]));
  const lines: ValidatedLine[] = [];
  for (const line of merged) {
    const menu = menus.get(line.menuId);
    if (!menu) return fail("MENU_NOT_FOUND", `메뉴 ${line.menuId}을(를) 찾을 수 없습니다`);
    lines.push({ menu, quantity: line.quantity });
  }

  return { ok: true, tableNumber, lines };
}
