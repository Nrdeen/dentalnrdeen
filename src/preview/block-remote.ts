/**
 * PREVIEW_ONLY. Blocks remote hosts and any /api path.
 * Same-origin static assets (fonts, modules, local blobs) still load.
 * This is not a service mock and must not be imported by the production app.
 */

const BLOCKED = "PREVIEW_ONLY blocked a network call. This preview has no backend adapter.";

function isAllowed(raw: string): boolean {
  if (raw.startsWith("blob:") || raw.startsWith("data:")) return true;
  try {
    const url = new URL(raw, window.location.origin);
    if (url.origin !== window.location.origin) return false;
    if (url.pathname.startsWith("/api/")) return false;
    return true;
  } catch {
    return false;
  }
}

function tryOverrideGlobal<T>(key: keyof typeof globalThis, createWrapper: (orig: T) => T): void {
  try {
    const desc = Object.getOwnPropertyDescriptor(globalThis, key);
    if (desc && !desc.writable && !desc.configurable && !desc.set) {
      return;
    }
    const orig = globalThis[key] as unknown as T;
    if (!orig) return;
    const wrapped = createWrapper(orig);
    if (!desc || desc.configurable) {
      Object.defineProperty(globalThis, key, {
        configurable: true,
        enumerable: desc?.enumerable ?? true,
        writable: true,
        value: wrapped,
      });
    } else if (desc.writable || desc.set) {
      (globalThis as unknown as Record<string, unknown>)[key as string] = wrapped;
    }
  } catch {
    // Host environment locks this global (e.g. hardened iframe); skip gracefully.
  }
}

export function blockRemoteNetwork(): void {
  tryOverrideGlobal<typeof window.fetch>("fetch", (orig) => {
    const bound = orig.bind(window);
    return (input: RequestInfo | URL, init?: RequestInit) => {
      const raw = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (!isAllowed(raw)) return Promise.reject(new Error(BLOCKED));
      return bound(input, init);
    };
  });

  try {
    const open = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (
      method: string,
      url: string | URL,
      async?: boolean,
      username?: string | null,
      password?: string | null,
    ) {
      if (!isAllowed(String(url))) throw new Error(BLOCKED);
      return open.call(this, method, url, async ?? true, username, password);
    };
  } catch {
    // Skip if XHR prototype is frozen
  }

  tryOverrideGlobal<typeof window.WebSocket>("WebSocket", (NativeWS) => {
    return class PreviewSocket extends NativeWS {
      constructor(url: string | URL, protocols?: string | string[]) {
        if (!isAllowed(String(url))) throw new Error(BLOCKED);
        super(url, protocols);
      }
    };
  });
}
