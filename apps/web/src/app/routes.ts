import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "./language";

export type Route =
  | { name: "gateway" }
  | { name: "local" }
  | { name: "online" }
  | { name: "guide" }
  | { name: "room"; roomCode: string };

const ROOM_CODE_PATTERN = /^[A-Z0-9]{4,12}$/;

/** Unknown paths fall back to the gateway rather than a dead end. */
export function parseRoute(pathname: string): Route {
  const [first = "", second = ""] = pathname.split("/").filter(Boolean);
  if (first === "local" || first === "online" || first === "guide") {
    return { name: first };
  }
  const roomCode = second.toUpperCase();
  if (first === "room" && ROOM_CODE_PATTERN.test(roomCode)) {
    return { name: "room", roomCode };
  }
  return { name: "gateway" };
}

export function routePath(route: Route): string {
  switch (route.name) {
    case "gateway":
      return "/";
    case "room":
      return `/room/${route.roomCode}`;
    default:
      return `/${route.name}`;
  }
}

const SITE_NAME = "Hudson Hustle";

/** What the tab and the history list call a route. `say` puts the words in the reader's language. */
export function routeTitle(route: Route, say: (text: string) => string = (text) => text): string {
  switch (route.name) {
    case "local":
      return `${say("Local game")} · ${SITE_NAME}`;
    case "online":
      return `${say("Play online")} · ${SITE_NAME}`;
    case "guide":
      return `${say("Rulebook")} · ${SITE_NAME}`;
    case "room":
      return `${say("Room")} ${route.roomCode} · ${SITE_NAME}`;
    default:
      return SITE_NAME;
  }
}

/** The current route, kept in step with the address bar and the back button. */
export function useRoute(): [Route, (route: Route, options?: { replace?: boolean }) => void] {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.pathname));

  useEffect(() => {
    const onPopState = () => setRoute(parseRoute(window.location.pathname));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const { t } = useLanguage();
  const title = routeTitle(route, t);
  const isRoom = route.name === "room";
  const path = routePath(route);
  useEffect(() => {
    document.title = title;
    // A room link is a private invitation; search engines are asked not to keep it.
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (isRoom && !robots) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.append(robots);
    }
    if (robots) {
      robots.content = isRoom ? "noindex" : "index, follow";
    }
    // Every address answers with this one page, so each real page names itself as the one to keep.
    // A room is nobody's page to keep and names none.
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (isRoom) {
      canonical?.remove();
    } else {
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.append(canonical);
      }
      canonical.href = `${window.location.origin}${path}`;
    }
  }, [title, isRoom, path]);

  const navigate = useCallback((next: Route, options?: { replace?: boolean }) => {
    const path = routePath(next);
    if (path !== window.location.pathname) {
      if (options?.replace) {
        window.history.replaceState(null, "", path);
      } else {
        window.history.pushState(null, "", path);
      }
    }
    setRoute(next);
  }, []);

  return [route, navigate];
}
