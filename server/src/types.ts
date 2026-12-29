export type Menu = {
  menuId: number;
  name: string;
  price: number;
};

export type OrderStatus = "RECEIVED" | "PREPARING" | "COMPLETED";

export type OrderItem = {
  orderItemId: number;
  orderId: number;
  menuId: number;
  menuName: string;
  unitPrice: number;
  quantity: number;
};

/** 저장소가 돌려주는 주문. orderedAt은 밀리초 정수(UTC epoch). */
export type Order = {
  orderId: number;
  tableNumber: number;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  orderedAt: number;
};
