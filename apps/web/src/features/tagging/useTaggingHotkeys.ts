import { useEffect } from "react";

export function useTaggingHotkeys(handlers: {
  onShiftOrSpace: () => void;
  onEnter: () => void;
  onPlayPause: () => void;
  onCode: (hotkey: string) => void;
}) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const tag = (event.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag && ["input", "textarea", "select"].includes(tag)) return;
      if (event.key === "Shift") {
        handlers.onShiftOrSpace();
        return;
      }
      if (event.key === "Enter") {
        event.preventDefault();
        handlers.onEnter();
        return;
      }
      if (event.key === " ") {
        event.preventDefault();
        handlers.onShiftOrSpace();
        return;
      }
      if (event.key.toLowerCase() === "k") {
        handlers.onPlayPause();
        return;
      }
      if (!event.ctrlKey && !event.metaKey && !event.altKey && event.key.length === 1) {
        handlers.onCode(event.key.toLowerCase());
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [handlers]);
}
