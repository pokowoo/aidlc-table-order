export type MessageKind = "success" | "error";

type Props = { text: string; kind: MessageKind };

/** 화면 안 알림 줄 */
export default function StatusMessage({ text, kind }: Props) {
  return (
    <p className={`status-message status-message-${kind}`} role={kind === "error" ? "alert" : "status"} data-testid="status-message">
      {text}
    </p>
  );
}
