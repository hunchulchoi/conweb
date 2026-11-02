const EASING = "cubic-bezier(.16,1,.3,1)";

// Targets are deliberately leaves or independent blocks: no child receives a
// second fade from an animated ancestor.
const targets: Array<{ selector: string; kind: string }> = [
  { selector: ".about__grid > div > .eyebrow, .about__grid > div > h2, .about__grid > div > .section-intro, .section-top .eyebrow, .section-top h2, .section-top > p, .process > .container > .eyebrow, .process > .container > h2, .process__intro, .contact__intro > *, .consultant__content > *", kind: "heading" },
  { selector: ".about__row", kind: "row" },
  { selector: ".about__photo, .program-detail__photo, .consultant__photo", kind: "photo" },
  { selector: ".program-choice", kind: "choice" },
  { selector: ".blueprint figcaption, .location-framework figcaption, .blueprint__center, .location-framework__result", kind: "figure" },
  { selector: ".blueprint li, .location-framework li", kind: "item" },
  { selector: ".process__list > li", kind: "step" },
  { selector: ".review", kind: "review" },
  { selector: ".contact__form-area", kind: "form" },
];
const selector = targets.map((target) => target.selector).join(", ");

export function setupScrollMotion(root: HTMLElement): () => void {
  if (typeof IntersectionObserver === "undefined" || typeof Element.prototype.animate !== "function") return () => {};

  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const print = window.matchMedia?.("print");
  const seen = new WeakSet<Element>();
  const registered = new Set<HTMLElement>();
  const active = new Map<HTMLElement, Animation[]>();
  let printing = print?.matches ?? false;
  let disposed = false;
  let observer: IntersectionObserver;

  const cancel = (element: HTMLElement) => {
    active.get(element)?.forEach((animation) => animation.cancel());
    active.delete(element);
  };
  const stopAll = () => {
    active.forEach((_, element) => cancel(element));
  };
  const disabled = () => !!reduced?.matches || printing;
  const focusedWithin = (element: HTMLElement) => element.contains(document.activeElement);

  try {
    observer = new IntersectionObserver((entries) => {
      if (disposed || disabled()) return;
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting || seen.has(target)) return;
        const element = target as HTMLElement;
        seen.add(element);
        observer.unobserve(element);
        if (focusedWithin(element)) return;
        const kind = element.dataset.scrollMotion;
        const siblings = element.parentElement ? Array.from(element.parentElement.children).filter((sibling) => registered.has(sibling as HTMLElement)) : [];
        const position = kind === "choice"
          ? Array.from(root.querySelectorAll(".program-choice")).indexOf(element)
          : siblings.indexOf(element);
        const delay = Math.min(Math.max(position, 0) * 60, 240);
        const fromTransform = kind === "photo" ? "translateY(16px) scale(.98)" : kind === "review" ? "translateY(14px)" : "translateY(20px)";
        const animations: Animation[] = [];
        try {
          animations.push(element.animate(
            [{ opacity: 0, transform: fromTransform }, { opacity: 1, transform: "translateY(0) scale(1)" }],
            { duration: kind === "photo" ? 800 : 650, delay, easing: EASING, fill: "backwards" },
          ));
          // Draw connectors from the attached side; mobile layouts turn them vertical.
          element.querySelectorAll<HTMLElement>(".diagram-line").forEach((line) => {
            const rect = line.getBoundingClientRect();
            const vertical = rect.height > rect.width;
            const origin = vertical ? (line.closest(".blueprint__center") ? "top" : "bottom") : (line.closest(".blueprint__center") ? "left" : "right");
            animations.push(line.animate(
              [{ transform: vertical ? "scaleY(0)" : "scaleX(0)", transformOrigin: origin }, { transform: vertical ? "scaleY(1)" : "scaleX(1)", transformOrigin: origin }],
              { duration: 700, delay, easing: EASING, fill: "backwards" },
            ));
          });
          active.set(element, animations);
          let remaining = animations.length;
          animations.forEach((animation) => {
            animation.onfinish = () => {
              remaining -= 1;
              if (!remaining) active.delete(element);
            };
          });
        } catch {
          animations.forEach((animation) => animation.cancel());
        }
      });
    }, { threshold: 0.05 });
  } catch {
    return () => {};
  }

  const register = () => {
    root.querySelectorAll<HTMLElement>(selector).forEach((element) => {
      if (registered.has(element)) return;
      const kind = targets.find((target) => element.matches(target.selector))?.kind;
      if (!kind) return;
      element.dataset.scrollMotion = kind;
      registered.add(element);
      if (!disabled() && !seen.has(element)) observer.observe(element);
    });
    // React may replace a selected program's detail; don't retain detached nodes.
    registered.forEach((element) => {
      if (!root.contains(element)) {
        observer.unobserve(element);
        cancel(element);
        registered.delete(element);
      }
    });
  };
  const sync = () => {
    if (disabled()) {
      observer.disconnect();
      stopAll();
    } else {
      registered.forEach((element) => {
        if (!seen.has(element)) observer.observe(element);
      });
    }
  };
  const onFocus = (event: FocusEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    registered.forEach((element) => {
      if (element.contains(target) || target.contains(element)) {
        seen.add(element);
        observer.unobserve(element);
        cancel(element);
      }
    });
  };
  const onBeforePrint = () => { printing = true; sync(); };
  const onAfterPrint = () => { printing = print?.matches ?? false; sync(); };
  const onPrintChange = (event: MediaQueryListEvent) => { printing = event.matches; sync(); };
  const onReducedChange = () => sync();

  register();
  const mutations = typeof MutationObserver === "undefined" ? null : new MutationObserver(register);
  mutations?.observe(root, { childList: true, subtree: true });
  root.addEventListener("focusin", onFocus);
  window.addEventListener("beforeprint", onBeforePrint);
  window.addEventListener("afterprint", onAfterPrint);
  reduced?.addEventListener?.("change", onReducedChange);
  print?.addEventListener?.("change", onPrintChange);

  return () => {
    disposed = true;
    observer.disconnect();
    mutations?.disconnect();
    stopAll();
    root.removeEventListener("focusin", onFocus);
    window.removeEventListener("beforeprint", onBeforePrint);
    window.removeEventListener("afterprint", onAfterPrint);
    reduced?.removeEventListener?.("change", onReducedChange);
    print?.removeEventListener?.("change", onPrintChange);
    registered.forEach((element) => delete element.dataset.scrollMotion);
    registered.clear();
  };
}
