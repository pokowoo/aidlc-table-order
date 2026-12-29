import { afterEach, describe, expect, spyOn, test } from "bun:test";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { createApp } from "../src/app";
import { openDatabase } from "../src/db";
import { createRepository, type Repository } from "../src/repository";
import type { OrderStatus } from "../src/types";

const START = Date.UTC(2026, 11, 28, 8, 30, 0, 123);

type Harness = { baseUrl: string; repository: Repository };

const servers: Server[] = [];

afterEach(() => {
  while (servers.length > 0) servers.pop()?.close();
});

async function start(override?: (repository: Repository) => Repository): Promise<Harness> {
  const repository = createRepository(openDatabase(":memory:"));
  const app = createApp({ repository: override ? override(repository) : repository, now: () => START });
  const server = await new Promise<Server>((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  servers.push(server);
  const { port } = server.address() as AddressInfo;
  return { baseUrl: `http://127.0.0.1:${port}`, repository };
}

/** 주어진 상태의 주문 하나를 저장소에 바로 넣고 orderId를 돌려준다. */
function seedOrder(h: Harness, status: OrderStatus): number {
  return h.repository.insertOrder({
    tableNumber: 3,
    items: [{ menuId: 1, menuName: "스파게티", unitPrice: 10000, quantity: 2 }],
    totalAmount: 20000,
    status,
    orderedAt: START,
  }).orderId;
}

function patchStatus(h: Harness, orderIdPath: string | number, body: unknown) {
  return fetch(`${h.baseUrl}/api/orders/${orderIdPath}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

async function openOrders(h: Harness) {
  const res = await fetch(`${h.baseUrl}/api/orders`);
  return ((await res.json()) as { orders: any[] }).orders;
}

async function expectError(res: Response, status: number, code: string) {
  expect(res.status).toBe(status);
  const json = (await res.json()) as { error: { code: string; message: string } };
  expect(json.error.code).toBe(code);
  expect(typeof json.error.message).toBe("string");
}

describe("C4 PATCH /api/orders/{orderId}/status 성공 (FR6.1, FR6.3)", () => {
  test("RECEIVED → PREPARING → COMPLETED로 200 { order }, 완료 뒤 C3 목록에서 빠진다", async () => {
    const h = await start();
    const created = await fetch(`${h.baseUrl}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tableNumber: 3, items: [{ menuId: 1, quantity: 2 }] }),
    });
    const { order: createdOrder } = (await created.json()) as { order: any };

    const first = await patchStatus(h, createdOrder.orderId, { status: "PREPARING" });
    expect(first.status).toBe(200);
    const { order: preparing } = (await first.json()) as { order: any };
    expect(preparing).toEqual({ ...createdOrder, status: "PREPARING" });
    expect(preparing.orderedAt).toBe(new Date(START).toISOString());
    expect(preparing.items).toEqual([{ menuId: 1, menuName: "스파게티", unitPrice: 10000, quantity: 2 }]);
    expect((await openOrders(h)).map((o) => o.status)).toEqual(["PREPARING"]);

    const second = await patchStatus(h, createdOrder.orderId, { status: "COMPLETED" });
    expect(second.status).toBe(200);
    const { order: completed } = (await second.json()) as { order: any };
    expect(completed.status).toBe("COMPLETED");
    expect(await openOrders(h)).toEqual([]);
  });
});

describe("C4 다섯 가지 거부와 같은 상태 (FR6.2), 거부 뒤 상태 그대로", () => {
  const transitions: Array<[string, OrderStatus, OrderStatus]> = [
    ["건너뛰기 RECEIVED → COMPLETED", "RECEIVED", "COMPLETED"],
    ["되돌리기 PREPARING → RECEIVED", "PREPARING", "RECEIVED"],
    ["완료 주문 변경 COMPLETED → PREPARING", "COMPLETED", "PREPARING"],
    ["같은 상태 RECEIVED → RECEIVED", "RECEIVED", "RECEIVED"],
  ];

  for (const [name, from, to] of transitions) {
    test(`${name} → 409 INVALID_STATUS_TRANSITION`, async () => {
      const h = await start();
      const orderId = seedOrder(h, from);
      await expectError(await patchStatus(h, orderId, { status: to }), 409, "INVALID_STATUS_TRANSITION");
      expect(h.repository.findOrder(orderId)?.status).toBe(from);
    });
  }

  test("없는 상태 값 CANCELLED → 400 INVALID_STATUS", async () => {
    const h = await start();
    const orderId = seedOrder(h, "RECEIVED");
    await expectError(await patchStatus(h, orderId, { status: "CANCELLED" }), 400, "INVALID_STATUS");
    expect((await openOrders(h)).map((o) => o.status)).toEqual(["RECEIVED"]);
  });

  test("없는 주문 → 404 ORDER_NOT_FOUND, 다른 주문은 그대로", async () => {
    const h = await start();
    const orderId = seedOrder(h, "RECEIVED");
    await expectError(await patchStatus(h, 999, { status: "PREPARING" }), 404, "ORDER_NOT_FOUND");
    expect(h.repository.findOrder(orderId)?.status).toBe("RECEIVED");
  });
});

describe("C4 형태 오류 → 400 INVALID_REQUEST (BR13.1, BR13.2)", () => {
  const bodies: Array<[string, unknown]> = [
    ["status 없음", {}],
    ["status 빈 문자열", { status: "" }],
    ["status 숫자 5", { status: 5 }],
    ["status null", { status: null }],
    ["JSON이 아닌 본문", "{not json"],
  ];

  for (const [name, body] of bodies) {
    test(`${name}`, async () => {
      const h = await start();
      const orderId = seedOrder(h, "RECEIVED");
      await expectError(await patchStatus(h, orderId, body), 400, "INVALID_REQUEST");
      expect(h.repository.findOrder(orderId)?.status).toBe("RECEIVED");
    });
  }

  const paths = ["abc", "0", "007", "1.5", "-1", "99999999999999999999"];

  for (const path of paths) {
    test(`경로 ${path}`, async () => {
      const h = await start();
      seedOrder(h, "RECEIVED");
      await expectError(await patchStatus(h, path, { status: "PREPARING" }), 400, "INVALID_REQUEST");
      expect((await openOrders(h)).map((o) => o.status)).toEqual(["RECEIVED"]);
    });
  }
});

describe("C4 검증 순서: 처음 걸린 규칙 하나 (BR13.6)", () => {
  test("없는 주문에 CANCELLED → 400 INVALID_STATUS (404 아님)", async () => {
    const h = await start();
    await expectError(await patchStatus(h, 999, { status: "CANCELLED" }), 400, "INVALID_STATUS");
  });

  test("경로 abc에 status 없음 → 400 INVALID_REQUEST", async () => {
    const h = await start();
    await expectError(await patchStatus(h, "abc", {}), 400, "INVALID_REQUEST");
  });

  test("없는 주문에 건너뛰는 COMPLETED → 404 ORDER_NOT_FOUND (409 아님)", async () => {
    const h = await start();
    await expectError(await patchStatus(h, 999, { status: "COMPLETED" }), 404, "ORDER_NOT_FOUND");
  });
});

describe("C4 오류 처리 (BR9.1)", () => {
  test("저장소 findOrder가 예외를 던지면 500 INTERNAL_ERROR이고 내부 내용을 숨긴다", async () => {
    const logSpy = spyOn(console, "error").mockImplementation(() => {});
    const h = await start((repository) => ({
      ...repository,
      findOrder: () => {
        throw new Error("SQLITE_IOERR secret-detail");
      },
    }));
    const res = await patchStatus(h, 1, { status: "PREPARING" });
    expect(res.status).toBe(500);
    const text = await res.text();
    expect(JSON.parse(text).error.code).toBe("INTERNAL_ERROR");
    expect(text).not.toContain("secret-detail");
    expect(logSpy).toHaveBeenCalled();
    logSpy.mockRestore();
  });

  test("확인 뒤 상태가 바뀌어 조건부 변경이 아무것도 바꾸지 못하면 409 INVALID_STATUS_TRANSITION", async () => {
    const h = await start((repository) => ({
      ...repository,
      updateOrderStatus: () => null,
    }));
    const orderId = seedOrder(h, "RECEIVED");
    await expectError(await patchStatus(h, orderId, { status: "PREPARING" }), 409, "INVALID_STATUS_TRANSITION");
    expect(h.repository.findOrder(orderId)?.status).toBe("RECEIVED");
  });
});
