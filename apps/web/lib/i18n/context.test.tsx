import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { formatFloor, I18nProvider, localizeAmenity, useLocale } from "./context";
import { messages } from "./messages";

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

function LocaleProbe() {
  const { locale, setLocale, t } = useLocale();
  return (
    <div>
      <p data-testid="locale">{locale}</p>
      <p data-testid="heading">{t.search.heading}</p>
      <button type="button" onClick={() => setLocale("de")}>
        Switch DE
      </button>
    </div>
  );
}

describe("I18nProvider", () => {
  beforeEach(() => {
    const mem = createMemoryStorage();
    vi.stubGlobal("localStorage", mem);
    Object.defineProperty(window, "localStorage", {
      value: mem,
      configurable: true,
    });
    vi.spyOn(navigator, "language", "get").mockReturnValue("en-US");
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("defaults to English and persists locale changes", async () => {
    render(
      <I18nProvider>
        <LocaleProbe />
      </I18nProvider>
    );

    expect(screen.getByTestId("locale")).toHaveTextContent("en");
    expect(screen.getByTestId("heading")).toHaveTextContent("All resources");

    await userEvent.click(screen.getByRole("button", { name: "Switch DE" }));
    expect(screen.getByTestId("locale")).toHaveTextContent("de");
    expect(screen.getByTestId("heading")).toHaveTextContent("Alle Ressourcen");
    expect(localStorage.getItem("locale")).toBe("de");
  });

  it("restores a previously stored locale", () => {
    localStorage.setItem("locale", "de");
    render(
      <I18nProvider>
        <LocaleProbe />
      </I18nProvider>
    );
    expect(screen.getByTestId("locale")).toHaveTextContent("de");
  });

  it("detects German from navigator.language when no locale is stored", () => {
    vi.spyOn(navigator, "language", "get").mockReturnValue("de-DE");
    render(
      <I18nProvider>
        <LocaleProbe />
      </I18nProvider>
    );
    expect(screen.getByTestId("locale")).toHaveTextContent("de");
  });
});

describe("formatFloor", () => {
  it("formats null, ground, basement, and upper floors", () => {
    expect(formatFloor(null, messages.en.floors)).toBe("—");
    expect(formatFloor(0, messages.en.floors)).toBe("Ground");
    expect(formatFloor(-2, messages.en.floors)).toBe("B2");
    expect(formatFloor(3, messages.en.floors)).toBe("Floor 3");
  });
});

describe("localizeAmenity", () => {
  it("returns known translations and humanizes unknown slugs", () => {
    expect(localizeAmenity("whiteboard", messages.de.amenities)).toBe("Whiteboard");
    expect(localizeAmenity("ev_charger", messages.de.amenities)).toBe("E-Ladestation");
    expect(localizeAmenity("coffee_machine", messages.en.amenities)).toBe("Coffee Machine");
  });
});
