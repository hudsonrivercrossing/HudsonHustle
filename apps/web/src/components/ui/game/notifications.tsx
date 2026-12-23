import type { ReactNode, JSX } from "react";
import { GameOverPanel } from "./GameOverPanel";
import { NotificationStack, type GameplayNotification } from "./NotificationStack";

interface NotificationPipeProps {
  notifications: GameplayNotification[];
}

export function NotificationPipe({ notifications }: NotificationPipeProps): JSX.Element {
  return <NotificationStack notifications={notifications} />;
}

interface GameOverLayerProps {
  title: string;
  subtitle: string;
  actions: ReactNode;
  headlineDelayMs: number;
  /** Shown at once, without the count: the count has already been read once. */
  settled?: boolean;
  children: ReactNode;
}

export function GameOverLayer({ title, subtitle, actions, headlineDelayMs, settled, children }: GameOverLayerProps): JSX.Element {
  return (
    <GameOverPanel title={title} subtitle={subtitle} actions={actions} headlineDelayMs={headlineDelayMs} settled={settled}>
      {children}
    </GameOverPanel>
  );
}
