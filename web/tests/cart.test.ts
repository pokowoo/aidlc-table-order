import { describe, expect, test } from "bun:test";
import {
  addLine,
  cartKey,
  cartTotal,
  clearCart,
  decrease,
  emptyCart,
  increase,
  lineAmount,
  loadCart,
  parseCart,
  removeLine,
  saveCart,
  toOrderItems,
  type Cart,
  type CartLine,
  type CartStorage,
} from "../src/cart";
import type { Menu } from "../src/types";

// 서버 초기 메뉴와 같은 값 (server/src/db.ts)
const spaghetti: Menu = { menuId: 1, name: "스파게티", price: 10000 };
const risotto: Menu = { menuId: 2, name: "리조또", price: 20000 };
const steak: Menu = { menuId: 3, name: "스테이크", price: 30000 };

function lineOf(menu: Menu, quantity: number): CartLine {
  return { menuId: menu.menuId, name: menu.name, price: menu.price, quantity };
}

function cartOf(...lines: CartLine[]): Cart {
  return { lines };
}

/** 테스트용 메모리 저장소. localStorage와 같은 세 함수만 가진다. */
function memoryStorage(): CartStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

function throwingStorage(): CartStorage {
  return {
    getItem: () => {
      throw new Error("읽기 실패");
    },
    setItem: () => {
      throw new Error("쓰기 실패");
    },
    removeItem: () => {
      throw new Error("지우기 실패");
    },
  };
}

describe("담기 (BR10.2, FR4.1, FR4.2)", () => {
  test("FR4.1: 스파게티를 수량 1로 두 번 담으면 한 줄, 수량 2", () => {
    const cart = addLine(addLine(emptyCart(), spaghetti, 1), spaghetti, 1);
    expect(cart.lines).toEqual([lineOf(spaghetti, 2)]);
  });

  test("FR4.1: 빈 장바구니에 스파게티 수량 3으로 담으면 한 줄, 수량 3", () => {
    const cart = addLine(emptyCart(), spaghetti, 3);
    expect(cart.lines).toEqual([lineOf(spaghetti, 3)]);
  });

  test("FR4.2: 스파게티 60개에 50개를 더 담으면 99개", () => {
    const cart = addLine(cartOf(lineOf(spaghetti, 60)), spaghetti, 50);
    expect(cart.lines).toEqual([lineOf(spaghetti, 99)]);
  });

  test("FR4.2: 99개에 다시 담아도 99개", () => {
    const cart = addLine(cartOf(lineOf(spaghetti, 99)), spaghetti, 1);
    expect(cart.lines).toEqual([lineOf(spaghetti, 99)]);
  });

  test("다른 메뉴는 줄 끝에 더해지고 처음 담은 순서가 유지된다", () => {
    let cart = addLine(emptyCart(), steak, 1);
    cart = addLine(cart, spaghetti, 2);
    cart = addLine(cart, steak, 1);
    expect(cart.lines).toEqual([lineOf(steak, 2), lineOf(spaghetti, 2)]);
  });

  test("원래 장바구니 객체는 바뀌지 않는다", () => {
    const original = cartOf(lineOf(spaghetti, 1));
    const next = addLine(original, spaghetti, 2);
    const other = addLine(original, steak, 1);
    expect(original).toEqual(cartOf(lineOf(spaghetti, 1)));
    expect(next).not.toBe(original);
    expect(other).not.toBe(original);
  });
});

describe("− / + (BR10.3, FR4.6)", () => {
  test("FR4.6: 스파게티 5개에서 −를 한 번 누르면 4개, 총액 40,000원", () => {
    const cart = decrease(cartOf(lineOf(spaghetti, 5)), spaghetti.menuId);
    expect(cart.lines).toEqual([lineOf(spaghetti, 4)]);
    expect(cartTotal(cart)).toBe(40000);
  });

  test("1개에서 −는 1개 그대로", () => {
    const cart = decrease(cartOf(lineOf(spaghetti, 1)), spaghetti.menuId);
    expect(cart.lines).toEqual([lineOf(spaghetti, 1)]);
  });

  test("99개에서 +는 99개 그대로", () => {
    const cart = increase(cartOf(lineOf(spaghetti, 99)), spaghetti.menuId);
    expect(cart.lines).toEqual([lineOf(spaghetti, 99)]);
  });

  test("+는 하나 늘린다", () => {
    const original = cartOf(lineOf(spaghetti, 2), lineOf(steak, 1));
    const cart = increase(original, steak.menuId);
    expect(cart.lines).toEqual([lineOf(spaghetti, 2), lineOf(steak, 2)]);
    expect(original.lines[1]?.quantity).toBe(1);
  });
});

describe("X (BR10.4, FR4.6)", () => {
  test("FR4.6: 스파게티 2개와 스테이크 1개에서 스테이크를 빼면 스파게티 한 줄, 총액 20,000원", () => {
    const original = cartOf(lineOf(spaghetti, 2), lineOf(steak, 1));
    const cart = removeLine(original, steak.menuId);
    expect(cart.lines).toEqual([lineOf(spaghetti, 2)]);
    expect(cartTotal(cart)).toBe(20000);
    expect(original.lines).toHaveLength(2);
  });
});

describe("금액 (BR10.5, FR4.3)", () => {
  test("FR4.3: 스파게티 2개와 스테이크 1개면 줄 금액 20,000원과 30,000원, 총액 50,000원", () => {
    const cart = cartOf(lineOf(spaghetti, 2), lineOf(steak, 1));
    expect(cart.lines.map(lineAmount)).toEqual([20000, 30000]);
    expect(cartTotal(cart)).toBe(50000);
  });

  test("빈 장바구니의 총액은 0", () => {
    expect(cartTotal(emptyCart())).toBe(0);
  });
});

describe("주문 항목 (BR11.2)", () => {
  test("줄 순서대로 menuId와 quantity만 돌려준다", () => {
    const cart = cartOf(lineOf(steak, 1), lineOf(spaghetti, 2), lineOf(risotto, 3));
    expect(toOrderItems(cart)).toEqual([
      { menuId: 3, quantity: 1 },
      { menuId: 1, quantity: 2 },
      { menuId: 2, quantity: 3 },
    ]);
  });

  test("빈 장바구니는 빈 목록", () => {
    expect(toOrderItems(emptyCart())).toEqual([]);
  });
});

describe("저장 값 읽기 (BR10.6)", () => {
  const valid = cartOf(lineOf(spaghetti, 2), lineOf(steak, 1));

  test("정상 값은 그대로 읽는다", () => {
    expect(parseCart(JSON.stringify(valid))).toEqual(valid);
  });

  test("빈 줄 목록은 빈 장바구니로 읽는다", () => {
    expect(parseCart(JSON.stringify({ lines: [] }))).toEqual(emptyCart());
  });

  // 정상 줄 하나에서 검사할 필드만 바꾼 줄
  const validLine = lineOf(spaghetti, 2);
  const badCases: Array<[string, string | null]> = [
    ["값 없음(null)", null],
    ["JSON이 아닌 글", "not json{"],
    ["최상위가 배열", JSON.stringify([validLine])],
    ["최상위가 숫자", "3"],
    ["lines가 배열 아님", JSON.stringify({ lines: "abc" })],
    ["lines 없음", JSON.stringify({})],
    ["줄이 객체 아님", JSON.stringify({ lines: [1] })],
    ["줄이 null", JSON.stringify({ lines: [null] })],
    ["menuId 문자열", JSON.stringify({ lines: [{ ...validLine, menuId: "1" }] })],
    ["menuId 0", JSON.stringify({ lines: [{ ...validLine, menuId: 0 }] })],
    ["quantity 0", JSON.stringify({ lines: [{ ...validLine, quantity: 0 }] })],
    ["quantity 100", JSON.stringify({ lines: [{ ...validLine, quantity: 100 }] })],
    ["quantity 1.5", JSON.stringify({ lines: [{ ...validLine, quantity: 1.5 }] })],
    ["price 음수", JSON.stringify({ lines: [{ ...validLine, price: -1 }] })],
    ["name 없음", JSON.stringify({ lines: [{ menuId: 1, price: 10000, quantity: 2 }] })],
    ["같은 menuId 두 줄", JSON.stringify({ lines: [validLine, { ...validLine, quantity: 1 }] })],
  ];

  for (const [label, raw] of badCases) {
    test(`${label}이면 빈 장바구니`, () => {
      expect(parseCart(raw)).toEqual(emptyCart());
    });
  }

  test("틀린 줄이 하나라도 있으면 정상 줄까지 모두 버린다", () => {
    const raw = JSON.stringify({ lines: [lineOf(steak, 1), { ...validLine, quantity: 0 }] });
    expect(parseCart(raw)).toEqual(emptyCart());
  });
});

describe("테이블별 저장 (BR10.6, FR4.8)", () => {
  test("cartKey(3)은 tableOrder.cart.3", () => {
    expect(cartKey(3)).toBe("tableOrder.cart.3");
  });

  test("FR4.8: 테이블 3에 저장하고 다시 읽으면 같고, 테이블 4는 빈 장바구니", () => {
    const storage = memoryStorage();
    const cart = cartOf(lineOf(spaghetti, 2), lineOf(steak, 1));
    saveCart(storage, 3, cart);
    expect(storage.data.get("tableOrder.cart.3")).toBe(JSON.stringify(cart));
    expect(loadCart(storage, 3)).toEqual(cart);
    expect(loadCart(storage, 4)).toEqual(emptyCart());
  });

  test("clearCart는 그 테이블만 비운다", () => {
    const storage = memoryStorage();
    saveCart(storage, 3, cartOf(lineOf(spaghetti, 2)));
    saveCart(storage, 4, cartOf(lineOf(steak, 1)));
    clearCart(storage, 3);
    expect(loadCart(storage, 3)).toEqual(emptyCart());
    expect(loadCart(storage, 4)).toEqual(cartOf(lineOf(steak, 1)));
  });

  test("저장소가 예외를 던져도 loadCart는 빈 장바구니, saveCart와 clearCart는 예외를 던지지 않는다", () => {
    const storage = throwingStorage();
    expect(loadCart(storage, 3)).toEqual(emptyCart());
    expect(() => saveCart(storage, 3, cartOf(lineOf(spaghetti, 1)))).not.toThrow();
    expect(() => clearCart(storage, 3)).not.toThrow();
  });
});
