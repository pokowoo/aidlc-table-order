import express, { type NextFunction, type Request, type Response } from "express";
import { ApiError, type ErrorCode } from "./errors";
import { validateOrderRequest, type ValidatedLine } from "./orderValidation";
import type { NewOrderItem, Repository } from "./repository";
import { canTransition, validateStatusChange } from "./statusChange";
import type { Order, OrderStatus } from "./types";

export type AppDeps = { repository: Repository; now: () => number };

// --- 응답 변환: 저장소 모양을 계약(C1~C3)의 모양으로 ---

/** 저장소의 Order(밀리초 orderedAt)를 계약의 Order(ISO 8601 UTC 문자열)로 바꾼다. */
function toOrderResponse(order: Order) {
  return {
    orderId: order.orderId,
    tableNumber: order.tableNumber,
    items: order.items.map(({ menuId, menuName, unitPrice, quantity }) => ({
      menuId,
      menuName,
      unitPrice,
      quantity,
    })),
    totalAmount: order.totalAmount,
    status: order.status,
    orderedAt: new Date(order.orderedAt).toISOString(),
  };
}

function sendError(res: Response, status: number, code: ErrorCode, message: string) {
  res.status(status).json({ error: { code, message } });
}

// --- 주문 만들기 계산 ---

/** 당시 메뉴 이름과 가격을 붙인 항목 (BR3.2). */
function toOrderItems(lines: ValidatedLine[]): NewOrderItem[] {
  return lines.map(({ menu, quantity }) => ({
    menuId: menu.menuId,
    menuName: menu.name,
    unitPrice: menu.price,
    quantity,
  }));
}

/** 총액 = 합(저장된 가격 x 수량). 요청의 가격과 총액은 쓰지 않는다 (BR3.1). */
function calculateTotal(items: NewOrderItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
}

// --- 주문 상태 바꾸기 ---

function transitionError(message: string): ApiError {
  return new ApiError(409, "INVALID_STATUS_TRANSITION", message);
}

/**
 * 검증을 통과한 요청으로 주문 상태를 바꾼다: 주문 존재(BR13.4) → 한 단계 앞으로만(BR13.5)
 * → 지금 상태가 확인한 값일 때만 바꾸기(BR13.6). 걸리면 ApiError를 던진다.
 */
function changeOrderStatus(repository: Repository, orderId: number, status: OrderStatus): Order {
  const current = repository.findOrder(orderId);
  if (!current) throw new ApiError(404, "ORDER_NOT_FOUND", `주문 ${orderId}을(를) 찾을 수 없습니다`);
  if (!canTransition(current.status, status)) {
    throw transitionError(`${current.status}에서 ${status}(으)로 바꿀 수 없습니다`);
  }
  const updated = repository.updateOrderStatus(orderId, current.status, status);
  if (!updated) throw transitionError("주문 상태가 그사이 바뀌었습니다");
  return updated;
}

// --- 오류 처리 ---

function isJsonParseError(err: unknown): boolean {
  return typeof err === "object" && err !== null && (err as { type?: unknown }).type === "entity.parse.failed";
}

/** 규칙 오류는 계약의 상태 코드로, JSON 해석 오류는 400으로, 그 밖의 오류는 500으로 (BR9.1). */
function handleError(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ApiError) {
    sendError(res, err.status, err.code, err.message);
    return;
  }
  if (isJsonParseError(err)) {
    sendError(res, 400, "INVALID_REQUEST", "요청 본문이 올바른 JSON이 아닙니다");
    return;
  }
  console.error("[server] 처리하지 못한 오류", err);
  sendError(res, 500, "INTERNAL_ERROR", "서버 오류가 발생했습니다");
}

// --- 앱 ---

export function createApp({ repository, now }: AppDeps) {
  const app = express();
  app.use(express.json());

  // C1 메뉴 목록 (BR1.2)
  app.get("/api/menus", (_req, res) => {
    res.status(200).json({ menus: repository.listMenus() });
  });

  // C2 주문 만들기 (BR2.1~BR2.7, BR3.1~BR3.4)
  app.post("/api/orders", (req, res) => {
    const result = validateOrderRequest(req.body, repository.findMenusByIds);
    if (!result.ok) throw result.error;
    const items = toOrderItems(result.lines);
    const order = repository.insertOrder({
      tableNumber: result.tableNumber,
      items,
      totalAmount: calculateTotal(items),
      status: "RECEIVED",
      orderedAt: now(),
    });
    res.status(201).json({ order: toOrderResponse(order) });
  });

  // C3 처리할 주문 목록 (BR4.1)
  app.get("/api/orders", (_req, res) => {
    res.status(200).json({ orders: repository.listOpenOrders().map(toOrderResponse) });
  });

  // C4 주문 상태 바꾸기 (BR13.1~BR13.6)
  app.patch("/api/orders/:orderId/status", (req, res) => {
    const request = validateStatusChange(req.params.orderId, req.body);
    if (!request.ok) throw request.error;
    const order = changeOrderStatus(repository, request.orderId, request.status);
    res.status(200).json({ order: toOrderResponse(order) });
  });

  // 없는 /api 경로 (계약 코드 목록 안에서 INVALID_REQUEST 사용)
  app.use("/api", () => {
    throw new ApiError(404, "INVALID_REQUEST", "없는 API 경로입니다");
  });

  app.use(handleError);

  return app;
}
