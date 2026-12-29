import type { Menu, OrderItemRequest } from "./types";

/** 장바구니 모듈 (BR10.2~BR10.6, BR11.2). 화면 코드와 분리된 순수 함수와, 저장소를 인자로 받는 저장 함수. */

/** 장바구니의 한 줄. 이름과 가격은 담을 때의 값이며 화면 표시용이다. */
export type CartLine = { menuId: number; name: string; price: number; quantity: number };

/** 한 테이블의 장바구니. 브라우저 저장 값 { lines }와 같은 모양이다 (C5). */
export type Cart = { lines: CartLine[] };

/** localStorage에서 쓰는 세 함수. 테스트는 메모리 저장소를 넘긴다. */
export type CartStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 99;

const CART_KEY_PREFIX = "tableOrder.cart.";

export function emptyCart(): Cart {
  return { lines: [] };
}

/** 수량을 1~99 안으로 맞춘다 (BR10.2, BR10.3). */
function clampQuantity(quantity: number): number {
  return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, quantity));
}

/** menuId 줄의 수량을 바꾼 새 장바구니. 다른 줄과 순서는 그대로. */
function changeQuantity(cart: Cart, menuId: number, change: (quantity: number) => number): Cart {
  return {
    lines: cart.lines.map((line) =>
      line.menuId === menuId ? { ...line, quantity: clampQuantity(change(line.quantity)) } : line,
    ),
  };
}

/** 같은 메뉴가 있으면 수량을 더하고(최대 99), 없으면 줄 끝에 새 줄을 더한다 (BR10.2). */
export function addLine(cart: Cart, menu: Menu, quantity: number): Cart {
  if (cart.lines.some((line) => line.menuId === menu.menuId)) {
    return changeQuantity(cart, menu.menuId, (current) => current + quantity);
  }
  const line: CartLine = { menuId: menu.menuId, name: menu.name, price: menu.price, quantity: clampQuantity(quantity) };
  return { lines: [...cart.lines, line] };
}

/** + 버튼: 하나 늘린다. 99면 그대로 (BR10.3). */
export function increase(cart: Cart, menuId: number): Cart {
  return changeQuantity(cart, menuId, (current) => current + 1);
}

/** − 버튼: 하나 줄인다. 1이면 그대로 (BR10.3). */
export function decrease(cart: Cart, menuId: number): Cart {
  return changeQuantity(cart, menuId, (current) => current - 1);
}

/** X 버튼: 그 줄을 뺀다 (BR10.4). */
export function removeLine(cart: Cart, menuId: number): Cart {
  return { lines: cart.lines.filter((line) => line.menuId !== menuId) };
}

/** 줄 금액 = 가격 x 수량 (BR10.5). */
export function lineAmount(line: CartLine): number {
  return line.price * line.quantity;
}

/** 총액 = 줄 금액의 합. 빈 장바구니는 0 (BR10.5). */
export function cartTotal(cart: Cart): number {
  return cart.lines.reduce((sum, line) => sum + lineAmount(line), 0);
}

/** C2 주문 요청 항목. 줄 순서대로 menuId와 quantity만 (BR11.2). */
export function toOrderItems(cart: Cart): OrderItemRequest[] {
  return cart.lines.map((line) => ({ menuId: line.menuId, quantity: line.quantity }));
}

function isIntegerAtLeast(value: unknown, min: number): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= min;
}

/** 저장 값의 한 줄이 C5 모양이면 CartLine, 아니면 null. */
function parseLine(item: unknown): CartLine | null {
  if (typeof item !== "object" || item === null) return null;
  const { menuId, name, price, quantity } = item as Record<string, unknown>;
  if (!isIntegerAtLeast(menuId, 1)) return null;
  if (typeof name !== "string") return null;
  if (!isIntegerAtLeast(price, 0)) return null;
  if (!isIntegerAtLeast(quantity, MIN_QUANTITY) || quantity > MAX_QUANTITY) return null;
  return { menuId, name, price, quantity };
}

function parseJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

/**
 * 저장 값을 장바구니로 읽는다 (BR10.6). 값이 없거나, JSON이 아니거나, C5 모양이 아니거나,
 * 같은 menuId 줄이 둘 이상이면 장바구니 전체를 빈 장바구니로 돌려준다.
 */
export function parseCart(raw: string | null): Cart {
  if (raw === null) return emptyCart();
  const value = parseJson(raw);
  if (typeof value !== "object" || value === null || Array.isArray(value)) return emptyCart();
  const rawLines = (value as { lines?: unknown }).lines;
  if (!Array.isArray(rawLines)) return emptyCart();

  const lines: CartLine[] = [];
  for (const item of rawLines) {
    const line = parseLine(item);
    if (line === null || lines.some((existing) => existing.menuId === line.menuId)) return emptyCart();
    lines.push(line);
  }
  return { lines };
}

/** 테이블별 저장 키 (C5). */
export function cartKey(tableNumber: number): string {
  return `${CART_KEY_PREFIX}${tableNumber}`;
}

/** 그 테이블의 장바구니를 읽는다. 저장소가 예외를 던지면 빈 장바구니 (BR10.6). */
export function loadCart(storage: CartStorage, tableNumber: number): Cart {
  try {
    return parseCart(storage.getItem(cartKey(tableNumber)));
  } catch (err) {
    console.error("[cart] 읽기 실패", err);
    return emptyCart();
  }
}

/** 그 테이블의 장바구니를 저장한다. 저장소가 예외를 던지면 기록만 하고 화면은 계속 동작한다. */
export function saveCart(storage: CartStorage, tableNumber: number, cart: Cart): void {
  try {
    storage.setItem(cartKey(tableNumber), JSON.stringify(cart));
  } catch (err) {
    console.error("[cart] 저장 실패", err);
  }
}

/** 그 테이블의 저장 값을 지운다. 다른 테이블은 그대로. */
export function clearCart(storage: CartStorage, tableNumber: number): void {
  try {
    storage.removeItem(cartKey(tableNumber));
  } catch (err) {
    console.error("[cart] 지우기 실패", err);
  }
}
