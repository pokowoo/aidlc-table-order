import { describe, expect, test } from "bun:test";
import { openDatabase } from "../src/db";
import { createRepository, type NewOrder } from "../src/repository";

function setup() {
  return createRepository(openDatabase(":memory:"));
}

function newOrder(overrides: Partial<NewOrder> = {}): NewOrder {
  return {
    tableNumber: 3,
    items: [
      { menuId: 1, menuName: "스파게티", unitPrice: 10000, quantity: 2 },
      { menuId: 3, menuName: "스테이크", unitPrice: 30000, quantity: 1 },
    ],
    totalAmount: 50000,
    status: "RECEIVED",
    orderedAt: Date.UTC(2026, 11, 28, 8, 30, 0, 123),
    ...overrides,
  };
}

describe("findOrder (BR13.4)", () => {
  test("있는 주문은 항목과 함께 돌려준다", () => {
    const repository = setup();
    const saved = repository.insertOrder(newOrder());
    const found = repository.findOrder(saved.orderId);
    expect(found).toEqual(saved);
    expect(found?.items.map((i) => [i.menuId, i.quantity])).toEqual([
      [1, 2],
      [3, 1],
    ]);
  });

  test("없는 번호는 null", () => {
    const repository = setup();
    repository.insertOrder(newOrder());
    expect(repository.findOrder(999)).toBeNull();
  });
});

describe("updateOrderStatus (BR13.6 조건부 변경)", () => {
  test("지금 상태가 from이면 바꾸고 바뀐 주문을 항목과 함께 돌려준다", () => {
    const repository = setup();
    const saved = repository.insertOrder(newOrder());
    const updated = repository.updateOrderStatus(saved.orderId, "RECEIVED", "PREPARING");
    expect(updated).toEqual({ ...saved, status: "PREPARING" });
    expect(repository.findOrder(saved.orderId)?.status).toBe("PREPARING");
  });

  test("지금 상태가 from과 다르면 null이고 상태는 그대로다", () => {
    const repository = setup();
    const saved = repository.insertOrder(newOrder({ status: "PREPARING" }));
    expect(repository.updateOrderStatus(saved.orderId, "RECEIVED", "PREPARING")).toBeNull();
    expect(repository.findOrder(saved.orderId)?.status).toBe("PREPARING");
  });

  test("없는 주문은 null", () => {
    const repository = setup();
    expect(repository.updateOrderStatus(999, "RECEIVED", "PREPARING")).toBeNull();
  });

  test("다른 주문의 상태는 바꾸지 않는다", () => {
    const repository = setup();
    const target = repository.insertOrder(newOrder({ tableNumber: 1 }));
    const other = repository.insertOrder(newOrder({ tableNumber: 2 }));
    repository.updateOrderStatus(target.orderId, "RECEIVED", "PREPARING");
    expect(repository.findOrder(other.orderId)?.status).toBe("RECEIVED");
  });
});

describe("완료된 주문 (FR6.3)", () => {
  test("COMPLETED로 바꾼 주문은 listOpenOrders()에서 빠진다", () => {
    const repository = setup();
    const done = repository.insertOrder(newOrder({ tableNumber: 1 }));
    const open = repository.insertOrder(newOrder({ tableNumber: 2 }));
    repository.updateOrderStatus(done.orderId, "RECEIVED", "PREPARING");
    repository.updateOrderStatus(done.orderId, "PREPARING", "COMPLETED");
    expect(repository.listOpenOrders().map((o) => o.orderId)).toEqual([open.orderId]);
    expect(repository.findOrder(done.orderId)?.status).toBe("COMPLETED");
  });
});
