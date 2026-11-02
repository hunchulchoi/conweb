import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setupScrollMotion } from "./scrollMotion";

type MediaQuery = MediaQueryList & {
  setMatches: (matches: boolean) => void;
};

class TestIntersectionObserver {
  static instances: TestIntersectionObserver[] = [];
  readonly observed = new Set<Element>();
  readonly observe = vi.fn((element: Element) => this.observed.add(element));
  readonly unobserve = vi.fn((element: Element) => this.observed.delete(element));
  readonly disconnect = vi.fn(() => this.observed.clear());

  constructor(private readonly callback: IntersectionObserverCallback) {
    TestIntersectionObserver.instances.push(this);
  }

  emit(element: Element, isIntersecting = true) {
    this.callback(
      [{ target: element, isIntersecting } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }
}

const fixture = `
  <main>
    <section class="about">
      <div class="about__grid">
        <div>
          <p class="eyebrow">About</p><h2>Title</h2><p class="section-intro">Intro</p>
          <div class="about__rows"><div class="about__row"><h3>Row</h3></div></div>
        </div>
        <figure class="about__photo"><img alt=""></figure>
      </div>
      <figure class="blueprint">
        <figcaption><h3>Blueprint</h3></figcaption>
        <div class="blueprint__center"><span class="diagram-line"></span></div>
        <ol><li>Area</li></ol>
      </figure>
    </section>
    <section class="consultant"><figure class="consultant__photo"><img alt=""><figcaption>Example</figcaption></figure><div class="consultant__content"><p>Example profile</p><h2>Name</h2><ul><li>Work</li></ul><a href="#contact">Contact</a></div></section>
    <section class="programs">
      <div class="section-top"><div><p class="eyebrow">Programs</p><h2>Title</h2></div><p>Intro</p></div>
      <button class="program-choice">Choice</button>
      <figure class="program-detail__photo"><img alt=""></figure>
      <figure class="location-framework"><figcaption>Location</figcaption><ol><li>Location item</li></ol><div class="location-framework__result"><span class="diagram-line"></span></div></figure>
    </section>
    <section class="process">
      <div class="container"><p class="eyebrow">Process</p><h2>Title</h2><p class="process__intro">Intro</p>
        <ol class="process__list"><li>Step</li></ol>
      </div>
    </section>
    <section><article class="review"><button>Read more</button></article></section>
    <section><div class="contact__intro"><h2>Contact</h2></div><div class="contact__form-area"><button>Submit</button></div></section>
  </main>`;

let mediaQueries: MediaQuery[];
let originalMatchMedia: PropertyDescriptor | undefined;
let originalAnimate: PropertyDescriptor | undefined;
let animationCalls: Array<{ element: Element; animation: Animation }>;
let animate: ReturnType<typeof vi.fn>;

function makeMediaQuery(matches = false): MediaQuery {
  let current = matches;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  const query = {
    media: "(prefers-reduced-motion: reduce)",
    get matches() { return current; },
    onchange: null,
    addListener: vi.fn((listener: (event: MediaQueryListEvent) => void) => listeners.add(listener)),
    removeListener: vi.fn((listener: (event: MediaQueryListEvent) => void) => listeners.delete(listener)),
    addEventListener: vi.fn((_type: string, listener: (event: MediaQueryListEvent) => void) => listeners.add(listener)),
    removeEventListener: vi.fn((_type: string, listener: (event: MediaQueryListEvent) => void) => listeners.delete(listener)),
    dispatchEvent: vi.fn(() => true),
    setMatches(next: boolean) {
      current = next;
      const event = { matches: current, media: query.media } as MediaQueryListEvent;
      listeners.forEach((listener) => listener(event));
    },
  };
  return query as MediaQuery;
}

function installMediaQueries(reduced = false) {
  mediaQueries = [makeMediaQuery(reduced), makeMediaQuery(false)];
  vi.stubGlobal("matchMedia", undefined);
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn((query: string) => query === "print" ? mediaQueries[1] : mediaQueries[0]),
  });
}

function installAnimationSupport() {
  animationCalls = [];
  animate = vi.fn(function (this: Element) {
    const animation = { cancel: vi.fn(), onfinish: null } as unknown as Animation;
    animationCalls.push({ element: this, animation });
    return animation;
  });
  Object.defineProperty(Element.prototype, "animate", { configurable: true, value: animate });
}

function root() {
  document.body.innerHTML = fixture;
  return document.querySelector("main") as HTMLElement;
}

function observer() {
  return TestIntersectionObserver.instances[0];
}

beforeEach(() => {
  TestIntersectionObserver.instances = [];
  originalMatchMedia = Object.getOwnPropertyDescriptor(window, "matchMedia");
  originalAnimate = Object.getOwnPropertyDescriptor(Element.prototype, "animate");
  vi.stubGlobal("IntersectionObserver", TestIntersectionObserver);
  installMediaQueries();
  installAnimationSupport();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  if (originalMatchMedia) Object.defineProperty(window, "matchMedia", originalMatchMedia);
  else Reflect.deleteProperty(window, "matchMedia");
  if (originalAnimate) Object.defineProperty(Element.prototype, "animate", originalAnimate);
  else Reflect.deleteProperty(Element.prototype, "animate");
  document.body.innerHTML = "";
});

describe("setupScrollMotion", () => {
  it("keeps semantic content visible when motion support is missing or reduced", () => {
    const element = root().querySelector(".about__row") as HTMLElement;
    vi.stubGlobal("IntersectionObserver", undefined);
    const noObserverCleanup = setupScrollMotion(root());
    expect(animate).not.toHaveBeenCalled();
    expect(element.style.opacity).toBe("");
    noObserverCleanup();

    vi.stubGlobal("IntersectionObserver", TestIntersectionObserver);
    installMediaQueries(true);
    const reducedCleanup = setupScrollMotion(root());
    expect(observer().observe).not.toHaveBeenCalled();
    expect(animate).not.toHaveBeenCalled();
    expect(document.querySelector(".about__row")).not.toHaveAttribute("hidden");
    expect((document.querySelector(".about__row") as HTMLElement).style.opacity).toBe("");
    reducedCleanup();
  });

  it("reveals an entered target once and stops observing it", () => {
    const page = root();
    const row = page.querySelector(".about__row") as HTMLElement;
    const cleanup = setupScrollMotion(page);
    expect(observer().observed).toContain(row);

    observer().emit(row);
    observer().emit(row);

    expect(animate).toHaveBeenCalledTimes(1);
    expect(animate.mock.instances[0]).toBe(row);
    expect(observer().unobserve).toHaveBeenCalledWith(row);
    cleanup();
  });

  it("observes representative semantic content across Home sections", () => {
    const page = root();
    const cleanup = setupScrollMotion(page);
    const observed = observer().observed;
    const selectors = [
      ".about h2",
      ".about .section-intro",
      ".about__row",
      ".consultant__photo",
      ".consultant__content > h2",
      ".consultant__content > ul",
      ".program-choice",
      ".program-detail__photo",
      ".blueprint li",
      ".process__list li",
      ".review",
      ".contact__form-area",
    ];

    selectors.forEach((selector) => {
      const element = page.querySelector(selector);
      expect(element, `${selector} should exist in the Home fixture`).not.toBeNull();
      expect(observed).toContain(element);
    });
    expect(observed).not.toContain(page.querySelector(".consultant__content"));
    expect(observed).not.toContain(page.querySelector(".consultant__content li"));
    cleanup();
  });

  it("does not leave a keyboard-focused target hidden or animate it later", () => {
    const page = root();
    const row = page.querySelector(".about__row") as HTMLElement;
    const button = document.createElement("button");
    row.append(button);
    const cleanup = setupScrollMotion(page);

    button.focus();
    row.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    observer().emit(row);

    expect(animate).not.toHaveBeenCalled();
    expect(row.style.opacity).toBe("");
    expect(observer().unobserve).toHaveBeenCalledWith(row);
    cleanup();
  });

  it.each(["beforeprint", "reduced motion preference"])("cancels active motion on %s", (change) => {
    const page = root();
    const row = page.querySelector(".about__row") as HTMLElement;
    const cleanup = setupScrollMotion(page);
    observer().emit(row);
    const active = animationCalls.find((call) => call.element === row)?.animation;
    expect(active).toBeDefined();

    if (change === "beforeprint") window.dispatchEvent(new Event("beforeprint"));
    else mediaQueries[0].setMatches(true);

    expect(active?.cancel).toHaveBeenCalledTimes(1);
    const countAfterCancellation = animate.mock.calls.length;
    observer().emit(page.querySelector(".review") as HTMLElement);
    expect(animate).toHaveBeenCalledTimes(countAfterCancellation);
    cleanup();
  });

  it("disconnects resources and ignores observer callbacks after teardown", () => {
    const page = root();
    const row = page.querySelector(".about__row") as HTMLElement;
    const cleanup = setupScrollMotion(page);
    observer().emit(row);
    const active = animationCalls.find((call) => call.element === row)?.animation;

    cleanup();
    observer().emit(page.querySelector(".review") as HTMLElement);

    expect(observer().disconnect).toHaveBeenCalledTimes(1);
    expect(active?.cancel).toHaveBeenCalledTimes(1);
    expect(animate).toHaveBeenCalledTimes(1);
    expect(mediaQueries[0].removeEventListener).toHaveBeenCalled();
    expect(page).not.toContainHTML('data-scroll-motion="row"');
  });
});
