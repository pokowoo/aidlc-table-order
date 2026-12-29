import type { Database } from "bun:sqlite";
import type { Menu, Order, OrderItem, OrderStatus } from "./types";

export type NewOrderItem = {
  menuId: number;
  menuName: string;
  unitPrice: number;
  quantity: number;
};

export type NewOrder = {
  tableNumber: number;
  items: NewOrderItem[];
  totalAmount: number;
  status: OrderStatus;
  orderedAt: number;
};

export type Repository = ReturnType<typeof createRepository>;

// --- SQLite 행 모양과 camelCase 객체로 바꾸는 함수 (한곳에 모음) ---

type MenuRow = { menu_id: number; name: string; price: number };
type OrderRow = {
  order_id: number;
  table_number: number;
  total_amount: number;
  status: OrderStatus;
  ordered_at: number;
};
type OrderItemRow = {
  order_item_id: number;
  order_id: number;
  menu_id: number;
  menu_name: string;
  unit_price: number;
  quantity: number;
};

function toMenu(row: MenuRow): Menu {
  return { menuId: row.menu_id, name: row.name, price: row.price };
}

function toOrderItem(row: OrderItemRow): OrderItem {
  return {
    orderItemId: row.order_item_id,
    orderId: row.order_id,
    menuId: row.menu_id,
    menuName: row.menu_name,
    unitPrice: row.unit_price,
    quantity: row.quantity,
  };
}

function toOrder(row: OrderRow, items: OrderItem[]): Order {
  return {
    orderId: row.order_id,
    tableNumber: row.table_number,
    items,
    totalAmount: row.total_amount,
    status: row.status,
    orderedAt: row.ordered_at,
  };
}

/** 메뉴(MenuCatalog)와 주문(OrderManagement)의 저장소. */
export function createRepository(db: Database) {
  const selectMenus = db.query<MenuRow, []>("SELECT menu_id, name, price FROM menus ORDER BY menu_id");
  const insertOrderRow = db.query<OrderRow, [number, number, OrderStatus, number]>(
    "INSERT INTO orders (table_number, total_amount, status, ordered_at) VALUES (?, ?, ?, ?) RETURNING *",
  );
  const insertItemRow = db.query<OrderItemRow, [number, number, string, number, number]>(
    "INSERT INTO order_items (order_id, menu_id, menu_name, unit_price, quantity) VALUES (?, ?, ?, ?, ?) RETURNING *",
  );
  const selectOpenOrders = db.query<OrderRow, []>(
    "SELECT * FROM orders WHERE status <> 'COMPLETED' ORDER BY ordered_at, table_number, order_id",
  );
  const selectItemsOfOrder = db.query<OrderItemRow, [number]>(
    "SELECT * FROM order_items WHERE order_id = ? ORDER BY order_item_id",
  );
  const selectOrderById = db.query<OrderRow, [number]>("SELECT * FROM orders WHERE order_id = ?");
  const updateStatusIfCurrent = db.query<never, [OrderStatus, number, OrderStatus]>(
    "UPDATE orders SET status = ? WHERE order_id = ? AND status = ?",
  );

  function listMenus(): Menu[] {
    return selectMenus.all().map(toMenu);
  }

  function findMenusByIds(ids: number[]): Menu[] {
    if (ids.length === 0) return [];
    const placeholders = ids.map(() => "?").join(", ");
    return db
      .query<MenuRow, number[]>(
        `SELECT menu_id, name, price FROM menus WHERE menu_id IN (${placeholders}) ORDER BY menu_id`,
      )
      .all(...ids)
      .map(toMenu);
  }

  /** 주문과 항목을 한 트랜잭션으로 저장한다. 하나라도 실패하면 아무것도 남지 않는다 (BR3.3). */
  const insertOrder = db.transaction((input: NewOrder): Order => {
    const orderRow = insertOrderRow.get(input.tableNumber, input.totalAmount, input.status, input.orderedAt);
    if (!orderRow) throw new Error("주문 행을 저장하지 못했습니다");
    const items = input.items.map((item) => {
      const itemRow = insertItemRow.get(orderRow.order_id, item.menuId, item.menuName, item.unitPrice, item.quantity);
      if (!itemRow) throw new Error("주문 항목 행을 저장하지 못했습니다");
      return toOrderItem(itemRow);
    });
    return toOrder(orderRow, items);
  });

  /** 주문 행에 그 주문의 항목을 붙인다. listOpenOrders와 findOrder가 같이 쓴다. */
  function withItems(row: OrderRow): Order {
    return toOrder(row, selectItemsOfOrder.all(row.order_id).map(toOrderItem));
  }

  /** COMPLETED가 아닌 주문을 주문 시각, 테이블 번호, 주문 번호 순으로 (BR4.1). */
  function listOpenOrders(): Order[] {
    return selectOpenOrders.all().map(withItems);
  }

  /** 주문 한 건을 항목과 함께. 없으면 null (BR13.4). */
  function findOrder(orderId: number): Order | null {
    const row = selectOrderById.get(orderId);
    return row ? withItems(row) : null;
  }

  /** 지금 상태가 from일 때만 to로 바꾼다. 바뀐 행이 없으면 null (BR13.6). */
  function updateOrderStatus(orderId: number, from: OrderStatus, to: OrderStatus): Order | null {
    const { changes } = updateStatusIfCurrent.run(to, orderId, from);
    if (changes === 0) return null;
    return findOrder(orderId);
  }

  return {
    listMenus,
    findMenusByIds,
    insertOrder: (input: NewOrder): Order => insertOrder(input),
    listOpenOrders,
    findOrder,
    updateOrderStatus,
  };
}
