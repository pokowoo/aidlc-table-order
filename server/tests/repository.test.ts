import { describe, expect, test } from "bun:test";
import { openDatabase, seedMenus } from "../src/db";
import { createRepository, type NewOrder } from "../src/repository";

function setup() {
  const db = openDatabase(":memory:");
  return { db, repository: createRepository(db) };
}

function newOrder(overrides: Partial<NewOrder> = {}): NewOrder {
  return {
    tableNumber: 3,
    items: [{ menuId: 1, menuName: "스파게티", unitPrice: 10000, quantity: 1 }],
    totalAmount: 10000,
    status: "RECEIVED",
    orderedAt: Date.UTC(2026, 11, 28, 8, 30, 0, 123),
    ...overrides,
  };
}

describe("기본 메뉴 (BR1.1)", () => {
  test("처음 열 때 스파게티, 리조또, 스테이크를 이 순서로 넣는다", () => {
    const { repository } = setup();
    const menus = repository.listMenus();
    expect(menus.map((m) => [m.name, m.price])).toEqual([
      ["스파게티", 10000],
      ["리조또", 20000],
      ["스테이크", 30000],
    ]);
  });

  test("seedMenus를 다시 불러도 메뉴는 3개 그대로다", () => {
    const { db, repository } = setup();
    seedMenus(db);
    seedMenus(db);
    expect(repository.listMenus()).toHaveLength(3);
  });
});

describe("메뉴 목록 (BR1.2)", () => {
  test("menuId 오름차순으로 돌려준다", () => {
    const { repository } = setup();
    const ids = repository.listMenus().map((m) => m.menuId);
    expect(ids).toEqual([...ids].sort((a, b) => a - b));
    expect(ids[0]).toBe(1);
  });
});

describe("findMenusByIds (BR2.5)", () => {
  test("있는 메뉴만 돌려준다", () => {
    const { repository } = setup();
    const found = repository.findMenusByIds([1, 3, 999]);
    expect(found.map((m) => m.menuId).sort()).toEqual([1, 3]);
    expect(found.find((m) => m.menuId === 3)).toEqual({ menuId: 3, name: "스테이크", price: 30000 });
  });

  test("빈 목록이면 빈 배열", () => {
    const { repository } = setup();
    expect(repository.findMenusByIds([])).toEqual([]);
  });
});

describe("insertOrder (BR3.2, BR3.3)", () => {
  test("주문과 항목을 저장하고 당시 메뉴 이름과 가격을 남긴다", () => {
    const { repository } = setup();
    const saved = repository.insertOrder(
      newOrder({
        items: [
          { menuId: 1, menuName: "스파게티", unitPrice: 10000, quantity: 2 },
          { menuId: 3, menuName: "스테이크", unitPrice: 30000, quantity: 1 },
        ],
        totalAmount: 50000,
      }),
    );
    expect(saved.orderId).toBeGreaterThanOrEqual(1);
    expect(saved.status).toBe("RECEIVED");
    expect(saved.orderedAt).toBe(Date.UTC(2026, 11, 28, 8, 30, 0, 123));
    expect(saved.items.map((i) => [i.menuId, i.menuName, i.unitPrice, i.quantity])).toEqual([
      [1, "스파게티", 10000, 2],
      [3, "스테이크", 30000, 1],
    ]);

    const [listed] = repository.listOpenOrders();
    expect(listed).toEqual(saved);
  });

  test("항목 저장 중 실패하면 주문도 남지 않는다", () => {
    const { repository } = setup();
    const broken = newOrder({
      items: [
        { menuId: 1, menuName: "스파게티", unitPrice: 10000, quantity: 1 },
        { menuId: 2, menuName: null as unknown as string, unitPrice: 20000, quantity: 1 },
      ],
    });
    expect(() => repository.insertOrder(broken)).toThrow();
    expect(repository.listOpenOrders()).toEqual([]);
  });
});

describe("listOpenOrders (BR4.1)", () => {
  test("COMPLETED 주문은 빼고 돌려준다", () => {
    const { repository } = setup();
    repository.insertOrder(newOrder({ tableNumber: 1, status: "COMPLETED" }));
    repository.insertOrder(newOrder({ tableNumber: 2, status: "PREPARING" }));
    repository.insertOrder(newOrder({ tableNumber: 4, status: "RECEIVED" }));
    expect(repository.listOpenOrders().map((o) => o.tableNumber)).toEqual([2, 4]);
  });

  test("같은 시각이면 테이블 번호 순, 같은 테이블이면 orderId 순", () => {
    const { repository } = setup();
    const at = Date.UTC(2026, 11, 28, 9, 0, 0, 0);
    const t5 = repository.insertOrder(newOrder({ tableNumber: 5, orderedAt: at }));
    const t2a = repository.insertOrder(newOrder({ tableNumber: 2, orderedAt: at }));
    const t7 = repository.insertOrder(newOrder({ tableNumber: 7, orderedAt: at }));
    const t2b = repository.insertOrder(newOrder({ tableNumber: 2, orderedAt: at }));
    expect(repository.listOpenOrders().map((o) => o.orderId)).toEqual([
      t2a.orderId,
      t2b.orderId,
      t5.orderId,
      t7.orderId,
    ]);
  });

  test("저장 순서와 관계없이 이른 시각이 먼저이고 각 주문은 항목을 포함한다", () => {
    const { repository } = setup();
    const later = repository.insertOrder(newOrder({ tableNumber: 1, orderedAt: 2000 }));
    const earlier = repository.insertOrder(newOrder({ tableNumber: 9, orderedAt: 1000 }));
    const orders = repository.listOpenOrders();
    expect(orders.map((o) => o.orderId)).toEqual([earlier.orderId, later.orderId]);
    for (const order of orders) {
      expect(order.items).toHaveLength(1);
    }
  });

  test("주문이 없으면 빈 배열", () => {
    const { repository } = setup();
    expect(repository.listOpenOrders()).toEqual([]);
  });
});
