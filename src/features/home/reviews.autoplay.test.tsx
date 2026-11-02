import { act, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { reviews } from "../../content/site";
import { Reviews } from "./Reviews";

const geometry = { clientWidth: 300, scrollWidth: 950, cardWidth: 240, gap: 20, sectionVisible: true };
const observers: TestIntersectionObserver[] = [];
const originalIntersectionObserver = globalThis.IntersectionObserver;
const originalMatchMedia = window.matchMedia;
const originalHidden = Object.getOwnPropertyDescriptor(document, "hidden");
const originalClientWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "clientWidth");
const originalScrollWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "scrollWidth");
const originalScrollTo = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "scrollTo");
const originalGetBoundingClientRect = Object.getOwnPropertyDescriptor(Element.prototype, "getBoundingClientRect");
const originalGetComputedStyle = window.getComputedStyle;
let setMediaPreference: (query: string, matches: boolean) => void;
let scrollSpy: ReturnType<typeof vi.fn>;

class TestIntersectionObserver {
  static instances: TestIntersectionObserver[] = [];
  callback: IntersectionObserverCallback;
  target?: Element;
  disconnected = false;

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    TestIntersectionObserver.instances.push(this);
  }
  observe(target: Element) { this.target = target; }
  unobserve() {}
  disconnect() { this.disconnected = true; }
  takeRecords(): IntersectionObserverEntry[] { return []; }
  setIntersecting(isIntersecting: boolean) {
    this.callback([{ isIntersecting, target: this.target } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
  }
}

function setupEnvironment() {
  vi.useFakeTimers();
  geometry.clientWidth = 300;
  geometry.scrollWidth = 950;
  geometry.cardWidth = 240;
  geometry.gap = 20;
  geometry.sectionVisible = true;
  TestIntersectionObserver.instances = [];
  Object.defineProperty(globalThis, "IntersectionObserver", { configurable: true, value: TestIntersectionObserver });
  Object.defineProperty(document, "hidden", { configurable: true, value: false });

  const media = new Map<string, { matches: boolean; listeners: Set<(event: MediaQueryListEvent) => void> }>();
  const getMedia = (query: string) => {
    let state = media.get(query);
    if (!state) {
      state = { matches: query === "(hover: hover)", listeners: new Set() };
      media.set(query, state);
    }
    return state;
  };
  window.matchMedia = vi.fn((query: string) => {
    const state = getMedia(query);
    return {
      media: query,
      get matches() { return state.matches; },
      onchange: null,
      addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => state.listeners.add(listener),
      removeEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => state.listeners.delete(listener),
      addListener: (listener: (event: MediaQueryListEvent) => void) => state.listeners.add(listener),
      removeListener: (listener: (event: MediaQueryListEvent) => void) => state.listeners.delete(listener),
      dispatchEvent: () => true,
    } as MediaQueryList;
  });
  setMediaPreference = (query: string, matches: boolean) => {
    const state = getMedia(query);
    state.matches = matches;
    const event = { matches, media: query } as MediaQueryListEvent;
    act(() => state.listeners.forEach((listener) => listener(event)));
  };

  Object.defineProperty(HTMLElement.prototype, "clientWidth", {
    configurable: true,
    get() { return this.classList.contains("reviews__track") ? geometry.clientWidth : 0; },
  });
  Object.defineProperty(HTMLElement.prototype, "scrollWidth", {
    configurable: true,
    get() { return this.classList.contains("reviews__track") ? geometry.scrollWidth : 0; },
  });
  Object.defineProperty(Element.prototype, "getBoundingClientRect", {
    configurable: true,
    value(this: HTMLElement) {
      if (this.id === "reviews") {
        return geometry.sectionVisible ? new DOMRect(0, 0, 900, 500) : new DOMRect(0, 1200, 900, 500);
      }
      const track = this.classList.contains("reviews__track") ? this : this.closest<HTMLElement>(".reviews__track");
      if (!track) return new DOMRect();
      if (this === track) return new DOMRect(0, 0, geometry.clientWidth, 200);
      const cards = Array.from(track.querySelectorAll<HTMLElement>(".review"));
      const index = cards.indexOf(this);
      const left = index * (geometry.cardWidth + geometry.gap) - track.scrollLeft;
      return new DOMRect(left, 0, geometry.cardWidth, 320);
    },
  });
  scrollSpy = vi.fn(function (this: HTMLElement, { left }: ScrollToOptions) {
    this.scrollLeft = left ?? 0;
  });
  Object.defineProperty(HTMLElement.prototype, "scrollTo", { configurable: true, value: scrollSpy });
  window.getComputedStyle = ((element: Element) => {
    const style = originalGetComputedStyle.call(window, element);
    if ((element as HTMLElement).classList?.contains("reviews__track")) {
      Object.defineProperty(style, "columnGap", { configurable: true, value: `${geometry.gap}px` });
    }
    return style;
  }) as typeof window.getComputedStyle;

}

function renderReviews(items = reviews, strict = false) {
  const content = <MemoryRouter><Reviews items={items} /></MemoryRouter>;
  return { ...render(strict ? <StrictMode>{content}</StrictMode> : content), scrollTo: scrollSpy };
}

function setVisible(isVisible = true) {
  const instances = TestIntersectionObserver.instances;
  const observer = instances[instances.length - 1];
  if (!observer) throw new Error("IntersectionObserver was not created");
  act(() => observer.setIntersecting(isVisible));
}

function advance(ms: number) {
  act(() => vi.advanceTimersByTime(ms));
}

beforeEach(() => setupEnvironment());
afterEach(() => {
  vi.useRealTimers();
  if (originalIntersectionObserver) Object.defineProperty(globalThis, "IntersectionObserver", { configurable: true, value: originalIntersectionObserver });
  else delete (globalThis as { IntersectionObserver?: typeof IntersectionObserver }).IntersectionObserver;
  window.matchMedia = originalMatchMedia;
  if (originalHidden) Object.defineProperty(document, "hidden", originalHidden);
  else delete (document as { hidden?: boolean }).hidden;
  if (originalClientWidth) Object.defineProperty(HTMLElement.prototype, "clientWidth", originalClientWidth);
  if (originalScrollWidth) Object.defineProperty(HTMLElement.prototype, "scrollWidth", originalScrollWidth);
  if (originalScrollTo) Object.defineProperty(HTMLElement.prototype, "scrollTo", originalScrollTo);
  else delete (HTMLElement.prototype as { scrollTo?: unknown }).scrollTo;
  if (originalGetBoundingClientRect) Object.defineProperty(Element.prototype, "getBoundingClientRect", originalGetBoundingClientRect);
  window.getComputedStyle = originalGetComputedStyle;
});

test("waits for visibility, advances every five seconds by card plus gap, and wraps to the start", () => {
  const { scrollTo } = renderReviews();
  const track = screen.getByRole("region", { name: "디자인 예시 후기 목록" });
  setVisible(false);
  advance(10_000);
  expect(scrollTo).not.toHaveBeenCalled();

  setVisible(true);
  advance(4_999);
  expect(scrollTo).not.toHaveBeenCalled();
  advance(1);
  expect(scrollTo).toHaveBeenLastCalledWith({ left: 260, behavior: "smooth" });
  advance(15_000);
  expect(scrollTo.mock.calls.map(([options]) => options.left)).toEqual([260, 520, 650, 0]);
  expect(track.scrollLeft).toBe(0);
});

test("hover pauses temporarily and resumes with a fresh five-second interval", () => {
  const { scrollTo } = renderReviews();
  setVisible();
  const section = document.querySelector("#reviews")!;
  advance(2_000);
  fireEvent.mouseEnter(section);
  advance(10_000);
  expect(scrollTo).not.toHaveBeenCalled();
  fireEvent.mouseLeave(section);
  advance(4_999);
  expect(scrollTo).not.toHaveBeenCalled();
  advance(1);
  expect(scrollTo).toHaveBeenCalledTimes(1);
});

test("touch-generated mouseenter does not block explicitly restarted autoplay", () => {
  setMediaPreference("(hover: hover)", false);
  const { scrollTo } = renderReviews();
  setVisible();
  const track = screen.getByRole("region", { name: "디자인 예시 후기 목록" });
  const section = document.querySelector("#reviews")!;
  fireEvent.touchStart(track);
  fireEvent.mouseEnter(section);
  const play = screen.getByRole("button", { name: "후기 자동 재생 시작" });
  fireEvent.touchStart(play);
  fireEvent.pointerDown(play);
  act(() => play.focus());
  fireEvent.click(play, { detail: 1 });
  expect(screen.getByRole("button", { name: "후기 자동 재생 일시정지" })).toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveAttribute("aria-live", "off");
  advance(5_000);
  expect(scrollTo).toHaveBeenCalledTimes(1);
});

test("programmatic section heading focus leaves eligible autoplay running", () => {
  const { scrollTo } = renderReviews();
  setVisible();
  const heading = document.querySelector<HTMLHeadingElement>("#reviews h2")!;
  act(() => heading.focus());
  expect(document.activeElement).toBe(heading);
  advance(5_000);
  expect(scrollTo).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button", { name: "후기 자동 재생 일시정지" })).toBeInTheDocument();
});

test.each(["focus", "control focus", "touch", "wheel", "arrow", "keyboard"] as const)(
  "%s interaction persistently pauses until playback is explicitly started, including while focused",
  (interaction) => {
    const { scrollTo } = renderReviews();
    setVisible();
    const track = screen.getByRole("region", { name: "디자인 예시 후기 목록" });
    const next = screen.getByRole("button", { name: "다음 후기" });
    if (interaction === "focus") act(() => track.focus());
    if (interaction === "control focus") act(() => next.focus());
    if (interaction === "touch") fireEvent.touchStart(track);
    if (interaction === "wheel") fireEvent.wheel(track);
    if (interaction === "arrow") fireEvent.click(next);
    if (interaction === "keyboard") fireEvent.keyDown(track, { key: "ArrowRight" });
    advance(10_000);
    expect(scrollTo.mock.calls.filter(([options]) => options.behavior === "smooth")).toHaveLength(interaction === "arrow" || interaction === "keyboard" ? 1 : 0);
    expect(screen.getByRole("button", { name: "후기 자동 재생 시작" })).toBeInTheDocument();

    const play = screen.getByRole("button", { name: "후기 자동 재생 시작" });
    play.focus();
    fireEvent.keyDown(play, { key: "Enter" });
    fireEvent.click(play);
    advance(4_999);
    expect(scrollTo).toHaveBeenCalledTimes(interaction === "arrow" || interaction === "keyboard" ? 1 : 0);
    advance(1);
    expect(scrollTo).toHaveBeenCalledTimes(interaction === "arrow" || interaction === "keyboard" ? 2 : 1);
  },
);

test("hidden tab, offscreen section, and printing suspend autoplay and restart a full interval", () => {
  const { scrollTo } = renderReviews();
  setVisible();
  advance(2_000);
  Object.defineProperty(document, "hidden", { configurable: true, value: true });
  fireEvent(document, new Event("visibilitychange"));
  advance(10_000);
  expect(scrollTo).not.toHaveBeenCalled();

  Object.defineProperty(document, "hidden", { configurable: true, value: false });
  fireEvent(document, new Event("visibilitychange"));
  setVisible(false);
  advance(6_000);
  expect(scrollTo).not.toHaveBeenCalled();
  setVisible(true);
  fireEvent(window, new Event("beforeprint"));
  advance(6_000);
  expect(scrollTo).not.toHaveBeenCalled();
  fireEvent(window, new Event("afterprint"));
  advance(4_999);
  expect(scrollTo).not.toHaveBeenCalled();
  advance(1);
  expect(scrollTo).toHaveBeenCalledTimes(1);
});

test("initial and live reduced-motion preferences block autoplay and explicit play until motion is allowed", () => {
  setMediaPreference("(prefers-reduced-motion: reduce)", true);
  const { scrollTo } = renderReviews();
  setVisible();
  advance(10_000);
  const unavailable = screen.getByRole("button", { name: "모션 최소화 설정으로 후기 자동 재생 사용 불가" });
  expect(unavailable).toHaveAttribute("aria-disabled", "true");
  fireEvent.click(unavailable);
  advance(5_000);
  expect(scrollTo).not.toHaveBeenCalled();

  setMediaPreference("(prefers-reduced-motion: reduce)", false);
  expect(screen.getByRole("button", { name: "후기 자동 재생 시작" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "후기 자동 재생 시작" }));
  advance(5_000);
  expect(scrollTo).toHaveBeenCalledTimes(1);
});

test("live reduced-motion activation persistently pauses and live deactivation needs an explicit start", () => {
  const { scrollTo } = renderReviews();
  setVisible();
  advance(2_000);
  setMediaPreference("(prefers-reduced-motion: reduce)", true);
  advance(10_000);
  expect(scrollTo).not.toHaveBeenCalled();
  setMediaPreference("(prefers-reduced-motion: reduce)", false);
  advance(10_000);
  expect(scrollTo).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "후기 자동 재생 시작" }));
  advance(5_000);
  expect(scrollTo).toHaveBeenCalledTimes(1);
});

test("StrictMode leaves one interval and cleans it with the observer on unmount", () => {
  const { unmount } = renderReviews(reviews, true);
  setVisible();
  expect(vi.getTimerCount()).toBe(1);
  advance(5_000);
  expect(vi.getTimerCount()).toBe(1);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
  expect(TestIntersectionObserver.instances.every((observer) => observer.disconnected)).toBe(true);
});

test("rerendering to empty, single, or non-overflowing reviews removes the timer and playback controls", () => {
  const { rerender } = renderReviews();
  setVisible();
  expect(vi.getTimerCount()).toBe(1);

  const wrap = (items: typeof reviews) => <MemoryRouter><Reviews items={items} /></MemoryRouter>;
  rerender(wrap([]));
  expect.soft(vi.getTimerCount()).toBe(0);
  expect.soft(screen.queryByRole("button", { name: /후기 자동 재생/ })).not.toBeInTheDocument();

  rerender(wrap([reviews[0]]));
  expect(vi.getTimerCount()).toBe(0);
  expect(screen.queryByRole("button", { name: /후기 자동 재생/ })).not.toBeInTheDocument();

  geometry.clientWidth = 1_000;
  geometry.scrollWidth = 1_000;
  rerender(wrap(reviews));
  expect(vi.getTimerCount()).toBe(0);
  expect(screen.queryByRole("button", { name: /후기 자동 재생/ })).not.toBeInTheDocument();
});

test("counter aria-live is off only while automatic playback is eligible", () => {
  renderReviews();
  setVisible();
  const counter = screen.getByRole("status");
  expect(counter).toHaveAttribute("aria-live", "off");
  fireEvent.mouseEnter(document.querySelector("#reviews")!);
  expect(counter).toHaveAttribute("aria-live", "polite");
  fireEvent.mouseLeave(document.querySelector("#reviews")!);
  expect(counter).toHaveAttribute("aria-live", "off");
  fireEvent.click(screen.getByRole("button", { name: "이전 후기" }));
  expect(counter).toHaveAttribute("aria-live", "polite");
});
