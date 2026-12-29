import { useState } from "react";
import { formatPrice } from "../format";
import type { Menu } from "../types";
import QuantityPicker from "./QuantityPicker";

type Props = {
  menu: Menu;
  disabled: boolean;
  onOrder: (menu: Menu) => void;
  onAdd: (menu: Menu, quantity: number) => void;
};

const DEFAULT_QUANTITY = 1;

/** 메뉴 한 줄: 이름, 가격, 바로 주문 버튼, 수량 고르기, 담기 버튼 */
export default function MenuRow({ menu, disabled, onOrder, onAdd }: Props) {
  const [quantity, setQuantity] = useState(DEFAULT_QUANTITY);

  function handleAdd() {
    onAdd(menu, quantity);
    setQuantity(DEFAULT_QUANTITY); // BR10.1: 담은 뒤 1로 돌아간다
  }

  return (
    <li className="menu-row" data-testid="menu-row">
      <span className="menu-row-name">{menu.name}</span>
      <span className="menu-row-price">{formatPrice(menu.price)}</span>
      <button
        type="button"
        className="menu-row-order"
        data-testid="menu-row-order-button"
        disabled={disabled}
        onClick={() => onOrder(menu)}
      >
        주문
      </button>
      <QuantityPicker value={quantity} disabled={disabled} onChange={setQuantity} />
      <button
        type="button"
        className="menu-row-add"
        data-testid="menu-row-add-button"
        disabled={disabled}
        onClick={handleAdd}
      >
        담기
      </button>
    </li>
  );
}
