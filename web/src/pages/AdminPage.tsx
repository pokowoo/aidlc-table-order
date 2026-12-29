import { useCallback, useEffect, useState } from "react";
import { apiClient } from "../api";
import OrderRow from "../components/OrderRow";
import StatusMessage from "../components/StatusMessage";
import { nextStatus } from "../format";
import type { Order } from "../types";

type LoadState = "loading" | "loaded" | "failed";

/** 상태 변경 응답의 주문으로 그 줄을 바꾸고, COMPLETED면 목록에서 뺀다 (BR14.2). */
function applyUpdatedOrder(orders: Order[], updated: Order): Order[] {
  if (updated.status === "COMPLETED") return orders.filter((o) => o.orderId !== updated.orderId);
  return orders.map((o) => (o.orderId === updated.orderId ? updated : o));
}

/** 관리자 화면 /admin. 열 때와 새로고침 버튼을 누를 때만 불러온다 (BR6.2). */
export default function AdminPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  // U3: 상태 변경을 보내는 중인지, 상태 변경 실패 안내를 보여 줄지
  const [sending, setSending] = useState(false);
  const [statusChangeFailed, setStatusChangeFailed] = useState(false);

  const loadOrders = useCallback(async (isCancelled: () => boolean = () => false) => {
    setLoadState("loading");
    setStatusChangeFailed(false);
    const result = await apiClient.getOrders();
    if (isCancelled()) return;
    if (result.ok) {
      setOrders(result.data);
      setLoadState("loaded");
    } else {
      // 리뷰 지적 4: 실패하면 이전 목록과 빈 목록 안내를 숨기고 실패 안내만 보여 준다
      setOrders([]);
      setLoadState("failed");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void loadOrders(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, [loadOrders]);

  /** 다음 단계 버튼 (BR14.1~BR14.3). 보내는 동안 모든 상태 버튼과 새로고침을 잠근다. */
  const handleNextStatus = useCallback(async (order: Order) => {
    const status = nextStatus(order.status);
    if (status === null) return;
    setStatusChangeFailed(false);
    setSending(true);
    const result = await apiClient.updateOrderStatus(order.orderId, status);
    if (result.ok) {
      setOrders((current) => applyUpdatedOrder(current, result.data));
    } else {
      // BR14.3: 화면의 상태는 그대로 두고 안내만 보여 준다
      setStatusChangeFailed(true);
    }
    setSending(false);
  }, []);

  return (
    <section className="page admin-page">
      <div className="admin-toolbar">
        <h2 className="page-title">처리할 주문</h2>
        <button
          type="button"
          data-testid="admin-page-refresh-button"
          disabled={loadState === "loading" || sending}
          onClick={() => void loadOrders()}
        >
          새로고침
        </button>
      </div>

      {loadState === "loading" && <p className="loading">주문을 불러오는 중입니다</p>}

      {loadState === "failed" && <StatusMessage text="다시 시도해 주세요" kind="error" />}

      {loadState === "loaded" && statusChangeFailed && <StatusMessage text="다시 시도해 주세요" kind="error" />}

      {loadState === "loaded" &&
        (orders.length === 0 ? (
          <p className="empty-notice" data-testid="admin-page-empty-notice">
            처리할 주문이 없습니다
          </p>
        ) : (
          <ul className="order-list" data-testid="order-list">
            {orders.map((order) => (
              <OrderRow
                key={order.orderId}
                order={order}
                disabled={sending}
                onNextStatus={(o) => void handleNextStatus(o)}
              />
            ))}
          </ul>
        ))}
    </section>
  );
}
