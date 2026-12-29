import { MAX_QUANTITY, MIN_QUANTITY } from "../cart";

type Props = {
  value: number;
  disabled: boolean;
  onChange: (quantity: number) => void;
};

const QUANTITY_OPTIONS = Array.from({ length: MAX_QUANTITY - MIN_QUANTITY + 1 }, (_, i) => MIN_QUANTITY + i);

/** 담기 전에 고르는 수량. 1~99만 고를 수 있다 (BR10.1, FR4.2). */
export default function QuantityPicker({ value, disabled, onChange }: Props) {
  return (
    <select
      className="quantity-picker"
      data-testid="quantity-picker-select"
      aria-label="수량"
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(Number(event.target.value))}
    >
      {QUANTITY_OPTIONS.map((quantity) => (
        <option key={quantity} value={quantity}>
          {quantity}
        </option>
      ))}
    </select>
  );
}
