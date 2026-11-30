import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearTokens,
  getAccessToken,
  getIdToken,
  storeTokens,
} from "./token-storage";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };
}

describe("token-storage", () => {
  beforeEach(() => {
    const mem = createMemoryStorage();
    vi.stubGlobal("localStorage", mem);
    Object.defineProperty(window, "localStorage", {
      value: mem,
      configurable: true,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns null when no tokens are stored", () => {
    expect(getAccessToken()).toBeNull();
    expect(getIdToken()).toBeNull();
  });

  it("stores and retrieves access and id tokens", () => {
    storeTokens("access-123", "id-456");
    expect(getAccessToken()).toBe("access-123");
    expect(getIdToken()).toBe("id-456");
  });

  it("clears stored tokens", () => {
    storeTokens("access-123", "id-456");
    window.localStorage.setItem("tas_user", "user-json");
    clearTokens();
    expect(getAccessToken()).toBeNull();
    expect(getIdToken()).toBeNull();
    expect(window.localStorage.getItem("tas_user")).toBeNull();
  });

  it("is a no-op when window is unavailable", () => {
    vi.stubGlobal("window", undefined);
    expect(() => storeTokens("a", "b")).not.toThrow();
    expect(() => clearTokens()).not.toThrow();
    expect(getAccessToken()).toBeNull();
    expect(getIdToken()).toBeNull();
  });
});
