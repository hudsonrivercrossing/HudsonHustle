import type { JSX } from "react";
interface TicketPersonProps {
  /** The name as the reader's language writes it. */
  name: string;
}

/** Chinese, Japanese or Korean writing, which a seal sets upright, one character under the next. */
const UPRIGHT = /[\u2e80-\u9fff]/;

/**
 * Whose ticket it is, cut in a red name seal at the head of the ticket. The ticket's own label already
 * says where it runs, and the seal is decoration to a screen reader.
 */
export function TicketPerson({ name }: TicketPersonProps): JSX.Element {
  return (
    <span className="ticket-person" aria-hidden="true">
      <span className={UPRIGHT.test(name) ? "ticket-person__seal" : "ticket-person__seal ticket-person__seal--latin"}>{name}</span>
    </span>
  );
}
