// The worker that plays bot turns off the page. See botTurns.ts; it imports only the rules.
import { answerBotTurnRequest, type BotTurnAnswer, type BotTurnRequest } from "./botTurnRunner";

// The app is typed for the page; inside a worker `self` is the worker's own scope.
const scope = self as unknown as {
  onmessage: ((event: MessageEvent<BotTurnRequest>) => void) | null;
  postMessage(message: BotTurnAnswer): void;
};

scope.onmessage = (event) => {
  scope.postMessage(answerBotTurnRequest(event.data));
};
