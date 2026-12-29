import type { Menu, Order, OrderItemRequest, OrderStatus } from "./types";

/** API 호출 결과. 화면은 실패 이유와 관계없이 "다시 시도해 주세요"를 보여 준다 (BR5.3). */
export type ApiResult<T> = { ok: true; data: T } | { ok: false };

/** 2xx가 아니거나, 본문이 없거나 JSON이 아니거나, 네트워크 오류면 실패로 돌려준다. */
async function request<T>(path: string, init?: RequestInit): Promise<ApiResult<T>> {
  try {
    const res = await fetch(path, init);
    if (!res.ok) return { ok: false };
    const data = (await res.json()) as T;
    if (data === null || typeof data !== "object") return { ok: false };
    return { ok: true, data };
  } catch (err) {
    console.error("[api] 요청 실패", path, err);
    return { ok: false };
  }
}

export const apiClient = {
  /** C1 메뉴 목록 */
  async getMenus(): Promise<ApiResult<Menu[]>> {
    const result = await request<{ menus: Menu[] }>("/api/menus");
    if (!result.ok || !Array.isArray(result.data.menus)) return { ok: false };
    return { ok: true, data: result.data.menus };
  },

  /** C2 주문 만들기 */
  async createOrder(tableNumber: number, items: OrderItemRequest[]): Promise<ApiResult<Order>> {
    const result = await request<{ order: Order }>("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tableNumber, items }),
    });
    if (!result.ok || !result.data.order) return { ok: false };
    return { ok: true, data: result.data.order };
  },

  /** C3 처리할 주문 목록 */
  async getOrders(): Promise<ApiResult<Order[]>> {
    const result = await request<{ orders: Order[] }>("/api/orders");
    if (!result.ok || !Array.isArray(result.data.orders)) return { ok: false };
    return { ok: true, data: result.data.orders };
  },

  /** C4 주문 상태 바꾸기 */
  async updateOrderStatus(orderId: number, status: OrderStatus): Promise<ApiResult<Order>> {
    const result = await request<{ order: Order }>(`/api/orders/${orderId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!result.ok || !result.data.order) return { ok: false };
    return { ok: true, data: result.data.order };
  },
};
