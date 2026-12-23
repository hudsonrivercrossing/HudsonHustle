import type { JSX } from "react";
import { useMapWords } from "./mapWords";
import type { TableLine } from "./tableMessages";

export type GameplayNotification = {
  id: string;
  /** A sentence of the table by its id, or text that arrives whole: a refusal from the rules or the server. */
  message: TableLine;
  tone?: "neutral" | "success" | "warning";
};

interface NotificationStackProps {
  notifications: GameplayNotification[];
}

export function NotificationStack({ notifications }: NotificationStackProps): JSX.Element {
  const words = useMapWords();
  return (
    <div className="notification-pipe" aria-live="polite" aria-atomic="false">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={[
            "notification-pipe__item",
            notification.tone ? `notification-pipe__item--${notification.tone}` : ""
          ].filter(Boolean).join(" ")}
        >
          {words.show(notification.message)}
        </div>
      ))}
    </div>
  );
}
