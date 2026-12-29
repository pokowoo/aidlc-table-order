import { Database } from "bun:sqlite";

const DEFAULT_MENUS = [
  { name: "스파게티", price: 10000 },
  { name: "리조또", price: 20000 },
  { name: "스테이크", price: 30000 },
] as const;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS menus (
  menu_id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  price INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS orders (
  order_id INTEGER PRIMARY KEY AUTOINCREMENT,
  table_number INTEGER NOT NULL,
  total_amount INTEGER NOT NULL,
  status TEXT NOT NULL,
  ordered_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS order_items (
  order_item_id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(order_id),
  menu_id INTEGER NOT NULL,
  menu_name TEXT NOT NULL,
  unit_price INTEGER NOT NULL,
  quantity INTEGER NOT NULL
);
`;

/** 메뉴가 0개일 때만 기본 메뉴 3개를 이 순서로 넣는다 (BR1.1). */
export function seedMenus(db: Database): void {
  const row = db.query("SELECT COUNT(*) AS count FROM menus").get() as { count: number };
  if (row.count > 0) return;
  const insert = db.query("INSERT INTO menus (name, price) VALUES (?, ?)");
  db.transaction(() => {
    for (const menu of DEFAULT_MENUS) insert.run(menu.name, menu.price);
  })();
}

/** SQLite 파일(또는 ":memory:")을 열고 테이블을 만들고 기본 메뉴를 넣는다. */
export function openDatabase(path: string): Database {
  const db = new Database(path, { create: true });
  db.exec("PRAGMA foreign_keys = ON");
  db.exec(SCHEMA);
  seedMenus(db);
  return db;
}
