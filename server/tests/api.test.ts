import { afterEach, describe, expect, spyOn, test } from "bun:test";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { createApp } from "../src/app";
import { openDatabase } from "../src/db";
import { createRepository, type Repository } from "../src/repository";

const START = Date.UTC(2026, 11, 28, 8, 30, 0, 123);

type Harness = { baseUrl: string; clock: { value: number } };

const servers: Server[] = [];

afterEach(() => {
  while (servers.length > 0) servers.pop()?.close();
});

async function start(override?: (repository: Repository) => Repository): Promise<Harness> {
  const repository = createRepository(openDatabase(":memory:"));
  const clock = { value: START };
  const app = createApp({ repository: override ? override(repository) : repository, now: () => clock.value });
  const server = await new Promise<Server>((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  servers.push(server);
  const { port } = server.address() as AddressInfo;
  return { baseUrl: `http://127.0.0.1:${port}`, clock };
}

function postOrder(h: Harness, body: unknown) {
  return fetch(`${h.baseUrl}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

async function openOrders(h: Harness) {
  const res = await fetch(`${h.baseUrl}/api/orders`);
  return ((await res.json()) as { orders: any[] }).orders;
}

describe("C1 GET /api/menus", () => {
  test("200과 기본 메뉴 3개를 menuId 순으로 돌려준다", async () => {
    const h = await start();
    const res = await fetch(`${h.baseUrl}/api/menus`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { menus: any[] };
    expect(body.menus).toEqual([
      { menuId: 1, name: "스파게티", price: 10000 },
      { menuId: 2, name: "리조또", price: 20000 },
      { menuId: 3, name: "스테이크", price: 30000 },
    ]);
  });
});

describe("C2 POST /api/orders 성공", () => {
  test("201, RECEIVED, 서버 시각, 저장된 가격 기준 총액(요청 가격과 총액 무시)", async () => {
    const h = await start();
    const res = await postOrder(h, {
      tableNumber: 3,
      totalAmount: 1,
      items: [
        { menuId: 1, quantity: 2, price: 1 },
        { menuId: 3, quantity: 1, price: 1 },
      ],
    });
    expect(res.status).toBe(201);
    const { order } = (await res.json()) as { order: any };
    expect(order.orderId).toBeGreaterThanOrEqual(1);
    expect(order.tableNumber).toBe(3);
    expect(order.status).toBe("RECEIVED");
    expect(order.orderedAt).toBe(new Date(START).toISOString());
    expect(order.totalAmount).toBe(10000 * 2 + 30000);
    expect(order.items).toEqual([
      { menuId: 1, menuName: "스파게티", unitPrice: 10000, quantity: 2 },
      { menuId: 3, menuName: "스테이크", unitPrice: 30000, quantity: 1 },
    ]);
  });

  test("같은 메뉴 두 줄은 한 줄로 합치고 처음 나온 순서를 지킨다", async () => {
    const h = await start();
    const res = await postOrder(h, {
      tableNumber: 1,
      items: [
        { menuId: 2, quantity: 1 },
        { menuId: 1, quantity: 1 },
        { menuId: 2, quantity: 3 },
      ],
    });
    expect(res.status).toBe(201);
    const { order } = (await res.json()) as { order: any };
    expect(order.items.map((i: any) => [i.menuId, i.quantity])).toEqual([
      [2, 4],
      [1, 1],
    ]);
    expect(order.totalAmount).toBe(20000 * 4 + 10000);
  });

  test("같은 요청을 두 번 보내면 주문이 두 개 생긴다 (BR3.4)", async () => {
    const h = await start();
    const body = { tableNumber: 4, items: [{ menuId: 1, quantity: 1 }] };
    const first = (await (await postOrder(h, body)).json()) as { order: any };
    const second = (await (await postOrder(h, body)).json()) as { order: any };
    expect(first.order.orderId).not.toBe(second.order.orderId);
    expect(await openOrders(h)).toHaveLength(2);
  });
});

describe("C2 POST /api/orders 오류 (저장 안 됨)", () => {
  const valid = { tableNumber: 3, items: [{ menuId: 1, quantity: 1 }] };
  const cases: Array<[string, unknown, string]> = [
    ["JSON이 아닌 본문", "{not json", "INVALID_REQUEST"],
    ["tableNumber가 문자열", { ...valid, tableNumber: "3" }, "INVALID_REQUEST"],
    ["tableNumber가 없음", { items: valid.items }, "INVALID_REQUEST"],
    ["items가 배열이 아님", { ...valid, items: { menuId: 1, quantity: 1 } }, "INVALID_REQUEST"],
    ["항목의 quantity가 문자열", { ...valid, items: [{ menuId: 1, quantity: "1" }] }, "INVALID_REQUEST"],
    ["tableNumber 0", { ...valid, tableNumber: 0 }, "INVALID_TABLE_NUMBER"],
    ["tableNumber 1.5", { ...valid, tableNumber: 1.5 }, "INVALID_TABLE_NUMBER"],
    ["items 빈 배열", { ...valid, items: [] }, "EMPTY_ORDER"],
    ["수량 0", { ...valid, items: [{ menuId: 1, quantity: 0 }] }, "INVALID_QUANTITY"],
    ["수량 100", { ...valid, items: [{ menuId: 1, quantity: 100 }] }, "INVALID_QUANTITY"],
    [
      "같은 메뉴 합 99 초과",
      { ...valid, items: [{ menuId: 1, quantity: 50 }, { menuId: 1, quantity: 50 }] },
      "INVALID_QUANTITY",
    ],
    ["없는 menuId", { ...valid, items: [{ menuId: 999, quantity: 1 }] }, "MENU_NOT_FOUND"],
    [
      "합 99 초과와 없는 메뉴가 함께 있음",
      {
        ...valid,
        items: [
          { menuId: 1, quantity: 60 },
          { menuId: 1, quantity: 60 },
          { menuId: 999, quantity: 1 },
        ],
      },
      "INVALID_QUANTITY",
    ],
  ];

  for (const [name, body, code] of cases) {
    test(`${name} → 400 ${code}`, async () => {
      const h = await start();
      const res = await postOrder(h, body);
      expect(res.status).toBe(400);
      const json = (await res.json()) as { error: { code: string; message: string } };
      expect(json.error.code).toBe(code);
      expect(typeof json.error.message).toBe("string");
      expect(await openOrders(h)).toEqual([]);
    });
  }
});

describe("C3 GET /api/orders", () => {
  test("주문이 없으면 200과 빈 배열", async () => {
    const h = await start();
    const res = await fetch(`${h.baseUrl}/api/orders`);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ orders: [] });
  });

  test("만든 주문이 주문 시각 순으로 항목과 함께 나온다", async () => {
    const h = await start();
    h.clock.value = START + 1000;
    await postOrder(h, { tableNumber: 2, items: [{ menuId: 2, quantity: 1 }] });
    h.clock.value = START + 2000;
    await postOrder(h, { tableNumber: 1, items: [{ menuId: 3, quantity: 2 }] });
    const orders = await openOrders(h);
    expect(orders.map((o) => [o.tableNumber, o.orderedAt])).toEqual([
      [2, new Date(START + 1000).toISOString()],
      [1, new Date(START + 2000).toISOString()],
    ]);
    expect(orders[1].items).toEqual([{ menuId: 3, menuName: "스테이크", unitPrice: 30000, quantity: 2 }]);
    expect(orders[1].totalAmount).toBe(60000);
  });
});

describe("오류 처리", () => {
  test("저장소가 예외를 던지면 500 INTERNAL_ERROR이고 내부 내용을 숨긴다 (BR9.1)", async () => {
    const logSpy = spyOn(console, "error").mockImplementation(() => {});
    const h = await start((repository) => ({
      ...repository,
      listMenus: () => {
        throw new Error("SQLITE_IOERR secret-detail");
      },
    }));
    const res = await fetch(`${h.baseUrl}/api/menus`);
    expect(res.status).toBe(500);
    const text = await res.text();
    expect(JSON.parse(text).error.code).toBe("INTERNAL_ERROR");
    expect(text).not.toContain("secret-detail");
    expect(text).not.toContain("SQLITE_IOERR");
    expect(logSpy).toHaveBeenCalled();
    logSpy.mockRestore();
  });

  test("주문 저장이 실패해도 500 INTERNAL_ERROR", async () => {
    const logSpy = spyOn(console, "error").mockImplementation(() => {});
    const h = await start((repository) => ({
      ...repository,
      insertOrder: () => {
        throw new Error("disk full");
      },
    }));
    const res = await postOrder(h, { tableNumber: 1, items: [{ menuId: 1, quantity: 1 }] });
    expect(res.status).toBe(500);
    expect(((await res.json()) as any).error.code).toBe("INTERNAL_ERROR");
    logSpy.mockRestore();
  });

  test("없는 /api 경로는 404와 오류 본문", async () => {
    const h = await start();
    const res = await fetch(`${h.baseUrl}/api/nothing-here`);
    expect(res.status).toBe(404);
    const json = (await res.json()) as { error: { code: string; message: string } };
    expect(json.error.code).toBe("INVALID_REQUEST");
    expect(typeof json.error.message).toBe("string");
  });
});
