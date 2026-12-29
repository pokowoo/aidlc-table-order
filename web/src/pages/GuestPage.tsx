import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiClient } from "../api";
import {
  addLine,
  decrease,
  emptyCart,
  increase,
  loadCart,
  removeLine,
  saveCart,
  toOrderItems,
  type Cart,
  type CartStorage,
} from "../cart";
import CartPanel from "../components/CartPanel";
import MenuRow from "../components/MenuRow";
import StatusMessage, { type MessageKind } from "../components/StatusMessage";
import { parseTableNumber, writeLastTable } from "../lastTable";
import type { Menu, OrderItemRequest } from "../types";

type LoadState = "loading" | "loaded" | "failed";
type Message = { text: string; kind: MessageKind } | null;

const RETRY_TEXT = "다시 시도해 주세요";
const ORDER_SUCCESS_TEXT = "주문이 완료되었습니다";
const EMPTY_CART_TEXT = "메뉴를 먼저 주문한 뒤 결제해 주세요";

/**
 * window.localStorage를 쓰는 저장소. 저장소가 막힌 브라우저에서는 window.localStorage를 읽는 것만으로
 * 예외가 날 수 있어, 읽는 시점을 loadCart, saveCart의 try 안으로 미룬다.
 */
const browserStorage: CartStorage = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
  removeItem: (key) => window.localStorage.removeItem(key),
};

/** 손님 화면 /table/:tableNumber */
export default function GuestPage() {
  const params = useParams();
  const tableNumber = parseTableNumber(params.tableNumber);

  if (tableNumber === null) {
    // BR5.1: 잘못된 번호면 안내만 보여 주고 메뉴와 주문 버튼은 보여 주지 않는다
    return (
      <section className="page guest-page">
        <p className="invalid-table-notice" data-testid="invalid-table-notice">
          잘못된 테이블 번호입니다
        </p>
      </section>
    );
  }

  return <GuestOrdering key={tableNumber} tableNumber={tableNumber} />;
}

function GuestOrdering({ tableNumber }: { tableNumber: number }) {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [message, setMessage] = useState<Message>(null);
  // 바로 주문과 장바구니 주문 공통. 보내는 동안 주문과 장바구니를 바꾸는 모든 버튼을 잠근다
  const [sending, setSending] = useState(false);
  // 처음 한 번만 저장 값을 읽는다. 저장은 장바구니를 바꾸는 처리 함수 안에서 한다 (BR10.6)
  const [cart, setCart] = useState<Cart>(() => loadCart(browserStorage, tableNumber));

  const loadMenus = useCallback(async (isCancelled: () => boolean = () => false) => {
    setLoadState("loading");
    const result = await apiClient.getMenus();
    if (isCancelled()) return;
    if (result.ok) {
      setMenus(result.data);
      setLoadState("loaded");
    } else {
      setMenus([]);
      setLoadState("failed");
    }
  }, []);

  useEffect(() => {
    writeLastTable(tableNumber); // BR7.1
    let cancelled = false;
    void loadMenus(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, [tableNumber, loadMenus]);

  function updateCart(next: Cart) {
    setCart(next);
    saveCart(browserStorage, tableNumber, next);
  }

  /** 주문을 한 번 보낸다. 성공하면 장바구니를 빈 목록으로 저장한다 (BR11.3, BR12.1). 실패하면 그대로 (BR11.4). */
  async function sendOrder(items: OrderItemRequest[]) {
    setSending(true);
    setMessage(null);
    const result = await apiClient.createOrder(tableNumber, items);
    if (result.ok) {
      updateCart(emptyCart());
      setMessage({ text: ORDER_SUCCESS_TEXT, kind: "success" });
    } else {
      setMessage({ text: RETRY_TEXT, kind: "error" });
    }
    setSending(false);
  }

  function handleOrder(menu: Menu) {
    if (sending) return;
    // BR5.2: 누른 메뉴 하나, 수량 1. 장바구니 내용은 보내지 않는다
    void sendOrder([{ menuId: menu.menuId, quantity: 1 }]);
  }

  function handleCartOrder() {
    if (sending) return;
    if (cart.lines.length === 0) {
      window.alert(EMPTY_CART_TEXT); // BR11.1: 요청을 보내지 않는다
      return;
    }
    void sendOrder(toOrderItems(cart)); // BR11.2
  }

  function handleAdd(menu: Menu, quantity: number) {
    if (sending) return;
    updateCart(addLine(cart, menu, quantity)); // BR10.2
  }

  function handleIncrease(menuId: number) {
    if (sending) return;
    updateCart(increase(cart, menuId));
  }

  function handleDecrease(menuId: number) {
    if (sending) return;
    updateCart(decrease(cart, menuId));
  }

  function handleRemove(menuId: number) {
    if (sending) return;
    updateCart(removeLine(cart, menuId));
  }

  return (
    <section className="page guest-page">
      <h2 className="page-title">테이블 {tableNumber}</h2>

      {loadState === "loading" && <p className="loading">메뉴를 불러오는 중입니다</p>}

      {loadState === "failed" && (
        <div className="load-failed">
          <StatusMessage text={RETRY_TEXT} kind="error" />
          <button type="button" data-testid="guest-page-retry-button" onClick={() => void loadMenus()}>
            다시 시도
          </button>
        </div>
      )}

      {loadState === "loaded" && (
        <ul className="menu-list" data-testid="menu-list">
          {menus.map((menu) => (
            <MenuRow key={menu.menuId} menu={menu} disabled={sending} onOrder={handleOrder} onAdd={handleAdd} />
          ))}
        </ul>
      )}

      {/* 메뉴 불러오기 상태와 관계없이 보여 준다 */}
      <CartPanel
        cart={cart}
        disabled={sending}
        onIncrease={handleIncrease}
        onDecrease={handleDecrease}
        onRemove={handleRemove}
        onOrder={handleCartOrder}
      />

      {message && <StatusMessage text={message.text} kind={message.kind} />}
    </section>
  );
}
