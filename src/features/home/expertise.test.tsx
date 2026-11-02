import { act, cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TrustMetrics } from "./TrustMetrics";
import { ConsultantProfile } from "./ConsultantProfile";

let callback: IntersectionObserverCallback;
let observer: { observe: ReturnType<typeof vi.fn>; disconnect: ReturnType<typeof vi.fn> };
let frames: Map<number, FrameRequestCallback>;
let nextFrame: number;
let queries: Array<{ matches: boolean; addEventListener: ReturnType<typeof vi.fn>; removeEventListener: ReturnType<typeof vi.fn>; listeners: Set<() => void> }>;

beforeEach(() => {
  frames = new Map(); nextFrame = 0;
  queries = [];
  vi.stubGlobal("matchMedia", vi.fn(() => {
    const query = { matches: false, listeners: new Set<() => void>(), addEventListener: vi.fn((_type: string, fn: () => void) => query.listeners.add(fn)), removeEventListener: vi.fn((_type: string, fn: () => void) => query.listeners.delete(fn)) };
    queries.push(query); return query;
  }));
  vi.stubGlobal("IntersectionObserver", class {
    observe = vi.fn(); disconnect = vi.fn();
    constructor(cb: IntersectionObserverCallback) { callback = cb; observer = this; }
  });
  vi.stubGlobal("requestAnimationFrame", vi.fn((fn: FrameRequestCallback) => { frames.set(++nextFrame, fn); return nextFrame; }));
  vi.stubGlobal("cancelAnimationFrame", vi.fn((id: number) => frames.delete(id)));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function enter() { act(() => callback([{ isIntersecting: true } as IntersectionObserverEntry], observer as unknown as IntersectionObserver)); }
function tick(time: number) { const pending = [...frames.values()]; frames.clear(); act(() => pending.forEach((fn) => fn(time))); }
function visualValues(container: HTMLElement) { return [...container.querySelectorAll("[data-metric-value]")].map((node) => node.textContent); }

describe("demo expertise", () => {
  it("keeps final accessible values while counting once on entry", () => {
    const { container } = render(<TrustMetrics />);
    expect(screen.getByText("DEMO · 실제 실적 아님")).toBeTruthy();
    expect(visualValues(container)).toEqual(["12", "4", "5", "1"]);
    enter(); tick(0);
    expect(visualValues(container)).toEqual(["0", "0", "0", "1"]);
    tick(450);
    expect(visualValues(container)[3]).toBe("1");
    expect(screen.getByText("12+")).toBeTruthy();
    tick(900);
    expect(visualValues(container)).toEqual(["12", "4", "5", "1"]);
    enter(); expect(frames.size).toBe(0);
  });
  it("does not mutate unchanged values between animation frames", () => {
    const { container } = render(<TrustMetrics />);
    const mutations = new MutationObserver(() => {});
    mutations.observe(container, { childList: true, subtree: true });
    enter(); tick(0);
    mutations.takeRecords();
    tick(1);
    expect(mutations.takeRecords()).toHaveLength(0);
    tick(900);
    mutations.takeRecords();
    act(() => window.dispatchEvent(new Event("beforeprint")));
    expect(mutations.takeRecords()).toHaveLength(0);
    mutations.disconnect();
  });
  it("finishes and cleans up on reduced motion, print and unmount", () => {
    const { container, unmount } = render(<TrustMetrics />);
    enter(); tick(0);
    act(() => { queries[0].matches = true; queries[0].listeners.forEach((fn) => fn()); });
    expect(visualValues(container)).toEqual(["12", "4", "5", "1"]);
    expect(frames.size).toBe(0);
    unmount();
    expect(queries.every((query) => query.listeners.size === 0)).toBe(true);
    const again = render(<TrustMetrics />);
    enter(); tick(0); act(() => window.dispatchEvent(new Event("beforeprint")));
    expect(visualValues(again.container)).toEqual(["12", "4", "5", "1"]);
    again.unmount(); expect(frames.size).toBe(0);
  });
  it("starts static when reduced motion is already enabled and cancels on unmount", () => {
    vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
    const staticView = render(<TrustMetrics />);
    expect(visualValues(staticView.container)).toEqual(["12", "4", "5", "1"]);
    expect(frames.size).toBe(0);
    staticView.unmount();
    vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
    const animatedView = render(<TrustMetrics />);
    enter(); tick(0);
    const element = animatedView.container;
    animatedView.unmount();
    expect(visualValues(element)).toEqual([]);
    expect(frames.size).toBe(0);
    expect(observer.disconnect).toHaveBeenCalled();
  });
  it("shows final values if the observer or animation API fails", () => {
    vi.stubGlobal("IntersectionObserver", class { constructor() { throw new Error("unsupported"); } });
    const first = render(<TrustMetrics />);
    expect(visualValues(first.container)).toEqual(["12", "4", "5", "1"]);
    first.unmount();
    vi.stubGlobal("IntersectionObserver", class { observe = vi.fn(); disconnect = vi.fn(); constructor(cb: IntersectionObserverCallback) { callback = cb; observer = this; } });
    vi.stubGlobal("requestAnimationFrame", vi.fn(() => { throw new Error("unsupported"); }));
    const second = render(<TrustMetrics />); enter();
    expect(visualValues(second.container)).toEqual(["12", "4", "5", "1"]);
  });
  it("labels the fictional profile and links to the contact demo", () => {
    render(<MemoryRouter><ConsultantProfile /></MemoryRouter>);
    expect(screen.getByText("가상 인물 · 예시 프로필")).toBeTruthy();
    expect(screen.getByText("스톡 이미지 · 예시 프로필과 무관")).toBeTruthy();
    const photo = screen.getByRole("img", { name: "베이지색 정장을 입고 태블릿을 든 여성" });
    expect(photo.getAttribute("src")).toBe("/media/consultant-suit-tablet.webp");
    expect(photo.getAttribute("width")).toBe("1200");
    expect(photo.getAttribute("height")).toBe("1800");
    expect(photo.getAttribute("loading")).toBe("lazy");
    expect(screen.getByRole("link", { name: /상담 폼 체험하기/ }).getAttribute("href")).toBe("/#contact");
  });
});
