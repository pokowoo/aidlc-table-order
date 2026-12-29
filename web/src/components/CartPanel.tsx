import { cartTotal, type Cart } from "../cart";
import { formatPrice } from "../format";
import CartLineRow from "./CartLineRow";

type Props = {
  cart: Cart;
  disabled: boolean;
  onIncrease: (menuId: number) => void;
  onDecrease: (menuId: number) => void;
  onRemove: (menuId: number) => void;
  onOrder: () => void;
};

/** 장바구니 영역: 줄 목록, 빈 장바구니 안내, 총액, 장바구니 주문 버튼 */
export default function CartPanel({ cart, disabled, onIncrease, onDecrease, onRemove, onOrder }: Props) {
  return (
    <section className="cart-panel" data-testid="cart-panel">
      <h3 className="cart-panel-title">장바구니</h3>

      {cart.lines.length === 0 ? (
        <p className="empty-notice" data-testid="cart-panel-empty-notice">
          장바구니가 비어 있습니다
        </p>
      ) : (
        <ul className="cart-line-list" data-testid="cart-panel-line-list">
          {cart.lines.map((line) => (
            <CartLineRow
              key={line.menuId}
              line={line}
              disabled={disabled}
              onIncrease={onIncrease}
              onDecrease={onDecrease}
              onRemove={onRemove}
            />
          ))}
        </ul>
      )}

      <div className="cart-panel-foot">
        <span className="cart-panel-total" data-testid="cart-panel-total">
          총액 {formatPrice(cartTotal(cart))}
        </span>
        {/* 빈 장바구니에서도 누를 수 있어야 알림을 띄운다 (BR11.1). 보내는 중에만 잠근다 */}
        <button
          type="button"
          className="cart-panel-order"
          data-testid="cart-panel-order-button"
          disabled={disabled}
          onClick={onOrder}
        >
          장바구니 주문
        </button>
      </div>
    </section>
  );
}
