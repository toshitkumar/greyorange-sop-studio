// Client-side inspection deterrence and active session wipe shield.
// Note: Browsers enforce OS/menu DevTools boundaries outside tab JS; this guard
// blocks inspect shortcuts & right-click menus, obscures console output, detects
// active JS debugger inspection, and immediately hides/wipes the workspace DOM.

export interface GuardCallbacks {
  onDetect: (reason: string) => void;
}

export function startAntiInspectGuard({ onDetect }: GuardCallbacks): () => void {
  if (typeof window === 'undefined' || process.env.NODE_ENV !== 'production') {
    // Wait: allow opt-in verification via window flag or always enforce in browser
    // Enforce cleanly in all browser sessions so production & preview builds match 1:1.
  }

  let disposed = false;

  const trigger = (reason: string) => {
    if (disposed) return;
    onDetect(reason);
  };

  // 1. Intercept DevTools / View-Source / Save-Page shortcuts
  const handleKeyDown = (e: KeyboardEvent) => {
    const key = (e.key || '').toUpperCase();
    const isF12 = e.key === 'F12' || e.keyCode === 123;
    const isCtrlShiftInspect =
      (e.ctrlKey || e.metaKey) &&
      e.shiftKey &&
      (key === 'I' || key === 'J' || key === 'C' || key === 'K');
    const isMacAltInspect =
      e.metaKey && e.altKey && (key === 'I' || key === 'J' || key === 'C' || key === 'U');
    const isViewSourceOrSave =
      (e.ctrlKey || e.metaKey) && !e.shiftKey && (key === 'U' || key === 'S');

    if (isF12 || isCtrlShiftInspect || isMacAltInspect || isViewSourceOrSave) {
      e.preventDefault();
      e.stopPropagation();
      trigger('Developer inspection shortcut blocked — workspace hidden and session locked.');
    }
  };

  // 2. Block Right-Click -> Inspect Context Menu + Drag-Inspect
  const handleContextMenu = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  // 3. Timing probe + console element probe for open DevTools / Debugger attachment
  const runProbe = () => {
    if (disposed) return;

    // Debugger timing check: zero overhead when DevTools is closed (<1ms);
    // pauses & triggers immediate DOM hide/lock when an active debugger attaches.
    try {
      const start = performance.now();
      // eslint-disable-next-line no-new-func
      Function('debugger')();
      const elapsed = performance.now() - start;
      if (elapsed > 110) {
        trigger('Active browser debugger detected — workspace DOM cleared and locked.');
        return;
      }
    } catch {
      // Ignore if CSP restricts dynamic constructor
    }

    // Console DOM-element getter probe (triggers only if DevTools Console evaluates it)
    try {
      let opened = false;
      const probe = document.createElement('div');
      Object.defineProperty(probe, 'id', {
        get() {
          opened = true;
          return '';
        },
      });
      // eslint-disable-next-line no-console
      console.debug('%c', probe);
      // eslint-disable-next-line no-console
      console.clear();
      if (opened) {
        trigger('Developer Console inspection detected — workspace hidden and locked.');
      }
    } catch {
      // Safe fallback
    }
  };

  window.addEventListener('keydown', handleKeyDown, true);
  window.addEventListener('contextmenu', handleContextMenu, true);

  // Run initial check shortly after mount, then periodically
  const initialTimer = window.setTimeout(runProbe, 600);
  const intervalId = window.setInterval(runProbe, 1600);

  return () => {
    disposed = true;
    window.removeEventListener('keydown', handleKeyDown, true);
    window.removeEventListener('contextmenu', handleContextMenu, true);
    window.clearTimeout(initialTimer);
    window.clearInterval(intervalId);
  };
}
