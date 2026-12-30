export function useMenuOpen() {
  return useState<boolean>("ui-menu-open", () => false);
}

export function useTerminalOpen() {
  return useState<boolean>("ui-terminal-open", () => false);
}

export function toggleTheme() {
  if (import.meta.server) return;
  const el = document.documentElement;
  const next = el.getAttribute("data-theme") === "light" ? "dark" : "light";
  el.setAttribute("data-theme", next);
  try {
    localStorage.setItem("porto-theme", next);
  } catch {
    /* storage unavailable */
  }
}

export function routeLabel(path: string) {
  if (path === "/") return "Index";
  return path.replace("/", "").split("/")[0] ?? "Index";
}

/** Keep Tab cycling inside a modal container while it is open. */
export function trapTab(e: KeyboardEvent, container: HTMLElement | null) {
  if (e.key !== "Tab" || !container) return;
  const focusables = [...container.querySelectorAll<HTMLElement>(
    'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
  )].filter((el) => el.offsetParent !== null || el === document.activeElement);
  if (!focusables.length) return;
  if (!container.contains(document.activeElement)) {
    e.preventDefault();
    (e.shiftKey ? focusables[focusables.length - 1]! : focusables[0]!).focus();
    return;
  }
  const first = focusables[0]!;
  const last = focusables[focusables.length - 1]!;
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}
