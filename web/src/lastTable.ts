const LAST_TABLE_KEY = "tableOrder.lastTable";
const DEFAULT_TABLE = 1;

/** "3"처럼 숫자로만 된 1 이상의 정수 문자열이면 그 수, 아니면 null (BR5.1). */
export function parseTableNumber(value: string | undefined | null): number | null {
  if (!value || !/^[0-9]+$/.test(value)) return null;
  const n = Number(value);
  return Number.isSafeInteger(n) && n >= 1 ? n : null;
}

/** 마지막으로 연 손님 화면의 테이블 번호. 기록이 없거나 읽지 못하면 1 (BR7.1). */
export function readLastTable(): number {
  try {
    return parseTableNumber(localStorage.getItem(LAST_TABLE_KEY)) ?? DEFAULT_TABLE;
  } catch {
    return DEFAULT_TABLE;
  }
}

export function writeLastTable(tableNumber: number): void {
  try {
    localStorage.setItem(LAST_TABLE_KEY, String(tableNumber));
  } catch (err) {
    console.error("[lastTable] 저장 실패", err);
  }
}
