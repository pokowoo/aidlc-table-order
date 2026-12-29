import type { OrderStatus } from "./types";

const STATUS_LABELS: Record<OrderStatus, string> = {
  RECEIVED: "접수",
  PREPARING: "준비중",
  COMPLETED: "완료",
};

const NEXT_STATUS: Record<OrderStatus, OrderStatus | null> = {
  RECEIVED: "PREPARING",
  PREPARING: "COMPLETED",
  COMPLETED: null,
};

const NEXT_STATUS_LABELS: Record<OrderStatus, string> = {
  RECEIVED: "준비중으로",
  PREPARING: "완료로",
  COMPLETED: "",
};

/** 한 단계 다음 상태. COMPLETED는 다음이 없다 (BR13.5, BR14.1). */
export function nextStatus(status: OrderStatus): OrderStatus | null {
  return NEXT_STATUS[status] ?? null;
}

/** 다음 단계 버튼 글자: RECEIVED는 "준비중으로", PREPARING은 "완료로" (BR14.1). */
export function nextStatusLabel(status: OrderStatus): string {
  return NEXT_STATUS_LABELS[status] ?? "";
}

/** 10000 → "10,000원" */
export function formatPrice(amount: number): string {
  return `${amount.toLocaleString("ko-KR")}원`;
}

export function formatStatus(status: OrderStatus): string {
  return STATUS_LABELS[status] ?? status;
}

/** ISO 8601 UTC 문자열을 브라우저 현지 시각으로 */
export function formatOrderedAt(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString();
}
