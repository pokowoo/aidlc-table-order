export type Menu = {
  menuId: number;
  name: string;
  price: number;
};

export type OrderStatus = "RECEIVED" | "PREPARING" | "COMPLETED";

export type OrderItem = {
  menuId: number;
  menuName: string;
  unitPrice: number;
  quantity: number;
};

/** 계약 C2, C3의 주문. orderedAt은 ISO 8601 UTC 문자열. */
export type Order = {
  orderId: number;
  tableNumber: number;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  orderedAt: string;
};

export type OrderItemRequest = { menuId: number; quantity: number };
