import { lineAmount, type CartLine } from "../cart";
import { formatPrice } from "../format";

type Props = {
  line: CartLine;
  disabled: boolean;
  onIncrease: (menuId: number) => void;
  onDecrease: (menuId: number) => void;
  onRemove: (menuId: number) => void;
};

/** 장바구니 한 줄: 이름, − 버튼, 수량, + 버튼, 줄 금액, X 버튼 (BR10.3~BR10.5) */
export default function CartLineRow({ line, disabled, onIncrease, onDecrease, onRemove }: Props) {
  return (
    <li className="cart-line" data-testid="cart-line-row">
      <span className="cart-line-name">{line.name}</span>
      <span className="cart-line-quantity-group">
        <button
          type="button"
          className="cart-line-step"
          data-testid="cart-line-row-decrease-button"
          aria-label={`${line.name} 수량 하나 줄이기`}
          disabled={disabled}
          onClick={() => onDecrease(line.menuId)}
        >
          −
        </button>
        <span className="cart-line-quantity" data-testid="cart-line-row-quantity">
          {line.quantity}
        </span>
        <button
          type="button"
          className="cart-line-step"
          data-testid="cart-line-row-increase-button"
          aria-label={`${line.name} 수량 하나 늘리기`}
          disabled={disabled}
          onClick={() => onIncrease(line.menuId)}
        >
          +
        </button>
      </span>
      <span className="cart-line-amount" data-testid="cart-line-row-amount">
        {formatPrice(lineAmount(line))}
      </span>
      <button
        type="button"
        className="cart-line-remove"
        data-testid="cart-line-row-remove-button"
        aria-label={`${line.name} 빼기`}
        disabled={disabled}
        onClick={() => onRemove(line.menuId)}
      >
        X
      </button>
    </li>
  );
}
