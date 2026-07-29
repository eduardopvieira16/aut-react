import { useEffect } from "react";

interface DevToolsDeterrentOptions {
  enabled: boolean;
  blockContextMenu?: boolean;
}

function isDeveloperShortcut(event: KeyboardEvent): boolean {
  const key = event.key.toLowerCase();
  const windowsOrLinuxShortcut =
    event.ctrlKey &&
    event.shiftKey &&
    ["i", "j", "c", "k"].includes(key);
  const macOsShortcut =
    event.metaKey && event.altKey && ["i", "j", "c"].includes(key);
  const viewSourceShortcut =
    (event.ctrlKey || event.metaKey) && key === "u";

  return (
    event.key === "F12" ||
    windowsOrLinuxShortcut ||
    macOsShortcut ||
    viewSourceShortcut
  );
}

export function useDevToolsDeterrent({
  enabled,
  blockContextMenu = true,
}: DevToolsDeterrentOptions): void {
  useEffect(() => {
    if (!enabled) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (!isDeveloperShortcut(event)) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
    };

    const handleContextMenu = (event: MouseEvent): void => {
      if (blockContextMenu) {
        event.preventDefault();
      }
    };

    document.addEventListener("keydown", handleKeyDown, { capture: true });
    document.addEventListener("contextmenu", handleContextMenu);

    return () => {
      document.removeEventListener("keydown", handleKeyDown, { capture: true });
      document.removeEventListener("contextmenu", handleContextMenu);
    };
  }, [blockContextMenu, enabled]);
}
