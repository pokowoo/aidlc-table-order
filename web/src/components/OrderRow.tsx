import { formatOrderedAt, formatPrice, formatStatus, nextStatus, nextStatusLabel } from "../format";
import type { Order } from "../types";

type Props = {
  order: Order;
  disabled?: boolean;
  onNextStatus?: (order: Order) => void;
};

/** 주문 한 줄: 테이블 번호, 항목과 수량, 총액, 상태(한글), 주문 시각(현지), 다음 단계 버튼(U3) */
export default function OrderRow({ order, disabled = false, onNextStatus }: Props) {
  const hasNextStatus = nextStatus(order.status) !== null;
  return (
    <li className="order-row" data-testid="order-row">
      <div className="order-row-head">
        <strong>테이블 {order.tableNumber}</strong>
        <span className={`order-row-status status-${order.status.toLowerCase()}`}>{formatStatus(order.status)}</span>
      </div>
      <ul className="order-row-items">
        {order.items.map((item) => (
          <li key={item.menuId}>
            {item.menuName} {item.quantity}개
          </li>
        ))}
      </ul>
      <div className="order-row-foot">
        <span>{formatPrice(order.totalAmount)}</span>
        <span className="order-row-time">{formatOrderedAt(order.orderedAt)}</span>
      </div>
      {hasNextStatus && onNextStatus && (
        <div className="order-row-actions">
          <button
            type="button"
            className="order-row-next-status"
            data-testid="order-row-next-status-button"
            disabled={disabled}
            onClick={() => onNextStatus(order)}
          >
            {nextStatusLabel(order.status)}
          </button>
        </div>
      )}
    </li>
  );
}
