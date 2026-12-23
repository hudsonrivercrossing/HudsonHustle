import type { JSX } from "react";
import { getCityName, type MapConfig, type TicketDef, type TicketProgress } from "@hudson-hustle/game-core";
import { useMapWords } from "./mapWords";
import { TicketPerson } from "./TicketPerson";

interface TableTicketsProps {
  ticketProgress: TicketProgress[];
  config: MapConfig;
  focusedTicketId?: string | null;
  pinnedTicketId?: string | null;
  onFocusTicket?: (ticket: TicketDef | null) => void;
  onTogglePinnedTicket?: (ticket: TicketDef) => void;
  onDrawTickets?: () => void;
  drawTicketsDisabled?: boolean;
}

/** The player's destination tickets, and the pile to draw more from. */
export function TableTickets({
  ticketProgress,
  config,
  focusedTicketId = null,
  pinnedTicketId = null,
  onFocusTicket,
  onTogglePinnedTicket,
  onDrawTickets,
  drawTicketsDisabled = false
}: TableTicketsProps): JSX.Element {
  const words = useMapWords();
  const open = ticketProgress.filter((entry) => !entry.completed);
  const done = ticketProgress.filter((entry) => entry.completed);
  const connected = done.length;
  const shownId = focusedTicketId ?? pinnedTicketId;
  const story = ticketProgress.find((entry) => entry.ticket.id === shownId)?.ticket.story;
  const hasStories = ticketProgress.some((entry) => entry.ticket.story);

  return (
    <section className="table-tickets" aria-label={words.say("yourTickets", { connected, total: ticketProgress.length })}>
      <ul className="table-tickets__list">
        {[...open, ...done].map(({ ticket, completed }) => {
          const pinned = pinnedTicketId === ticket.id;
          return (
            <li key={ticket.id}>
              <button
                type="button"
                className={[
                  "ticket-stub",
                  ticket.person ? "ticket-stub--person" : "",
                  completed ? "ticket-stub--connected" : "",
                  focusedTicketId === ticket.id || pinned ? "ticket-stub--focused" : ""
                ].filter(Boolean).join(" ")}
                aria-pressed={pinned}
                aria-label={words.say("ticketOnMap", { from: getCityName(config, ticket.from), to: getCityName(config, ticket.to), points: ticket.points, connected: completed })}
                onMouseEnter={() => onFocusTicket?.(ticket)}
                onMouseLeave={() => onFocusTicket?.(null)}
                onFocus={() => onFocusTicket?.(ticket)}
                onBlur={() => onFocusTicket?.(null)}
                onClick={() => onTogglePinnedTicket?.(ticket)}
              >
                {ticket.person ? <TicketPerson name={ticket.person} /> : null}
                <span className="ticket-stub__route">
                  <span className="ticket-stub__city">{getCityName(config, ticket.from)}</span>
                  <span className="ticket-stub__city">{getCityName(config, ticket.to)}</span>
                </span>
                <span className="ticket-stub__end">
                  <span className="ticket-stub__points">{ticket.points}</span>
                  {completed ? <span className="ticket-stub__stamp">{words.reword("Done")}</span> : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {onDrawTickets ? (
        <button type="button" className="table-tickets__deck" disabled={drawTicketsDisabled} onClick={onDrawTickets}>
          {words.reword("Draw tickets")}
        </button>
      ) : null}
      {hasStories ? <p className="table-tickets__story">{story}</p> : null}
    </section>
  );
}

interface TicketChoiceProps {
  title: string;
  tickets: TicketDef[];
  config: MapConfig;
  minimumKeep: number;
  selectedIds: string[];
  focusedTicketId?: string | null;
  onToggle: (ticketId: string) => void;
  onConfirm: () => void;
  onFocusTicket?: (ticket: TicketDef | null) => void;
}

/** Tickets just dealt: choose which to keep. They sit where kept tickets live, so the map stays in view. */
export function TicketChoice({ title, tickets, config, minimumKeep, selectedIds, focusedTicketId = null, onToggle, onConfirm, onFocusTicket }: TicketChoiceProps): JSX.Element {
  const words = useMapWords();
  const kept = selectedIds.length;
  const story = tickets.find((ticket) => ticket.id === focusedTicketId)?.story;
  const hasStories = tickets.some((ticket) => ticket.story);
  return (
    <section className="ticket-choice" role="group" aria-label={title}>
      <header className="ticket-choice__header">
        <h2 className="ticket-choice__title">{title}</h2>
        <p className="ticket-choice__rule">
          {words.say("keepAtLeast", { count: minimumKeep })}
        </p>
        <p className="ticket-choice__rule">{words.reword("Hover or tap a ticket and its two stations light up on the map.")}</p>
      </header>
      <ul className="table-tickets__list">
        {tickets.map((ticket) => {
          const selected = selectedIds.includes(ticket.id);
          return (
            <li key={ticket.id}>
              <button
                type="button"
                className={[
                  "ticket-stub",
                  ticket.person ? "ticket-stub--person" : "",
                  "ticket-stub--choice",
                  selected ? "ticket-stub--kept" : "ticket-stub--returned",
                  focusedTicketId === ticket.id ? "ticket-stub--focused" : ""
                ].filter(Boolean).join(" ")}
                aria-pressed={selected}
                aria-label={words.say("ticketChoice", { from: getCityName(config, ticket.from), to: getCityName(config, ticket.to), points: ticket.points, keeping: selected })}
                onMouseEnter={() => onFocusTicket?.(ticket)}
                onMouseLeave={() => onFocusTicket?.(null)}
                onFocus={() => onFocusTicket?.(ticket)}
                onBlur={() => onFocusTicket?.(null)}
                onClick={() => {
                  // A finger cannot hover: the ticket just touched is the one shown on the map.
                  onFocusTicket?.(ticket);
                  onToggle(ticket.id);
                }}
              >
                {ticket.person ? <TicketPerson name={ticket.person} /> : null}
                <span className="ticket-stub__route">
                  <span className="ticket-stub__city">{getCityName(config, ticket.from)}</span>
                  <span className="ticket-stub__city">{getCityName(config, ticket.to)}</span>
                </span>
                <span className="ticket-stub__end">
                  <span className="ticket-stub__points">{ticket.points}</span>
                  <span className="ticket-stub__stamp">{words.reword(selected ? "Keep" : "Return")}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" className="ticket-choice__confirm" disabled={kept < minimumKeep} onClick={onConfirm}>
        {words.say("keepTickets", { count: kept })}
      </button>
      {hasStories ? <p className="table-tickets__story">{story}</p> : null}
    </section>
  );
}
