import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { reviews, siteCopy } from "../../content/site";
import "./reviews.css";

type Review = (typeof reviews)[number];
type NavigationState = {
  available: boolean;
  canPrevious: boolean;
  canNext: boolean;
  visibleStart: number;
  visibleEnd: number;
  count: number;
};

const inquiry = (
  <Link to="/#contact" className="text-link">
    상담 폼 체험하기 <span aria-hidden="true">↗</span>
  </Link>
);

function ReviewItem({ review, lead }: { review: Review; lead: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <article className={`review ${lead ? "review--lead" : ""}`}>
      <div className="review__topline">
        <p className="review__label">{review.label}</p>
        <span className="review__disclaimer">실제 수행 사례 아님</span>
      </div>
      <p className="review__situation">{review.situation}</p>
      <h3 className="review__title">{review.summary}</h3>
      <dl className="review__details">
        <div><dt>진료과</dt><dd>{review.specialty}</dd></div>
        <div><dt>지역</dt><dd>{review.region}</dd></div>
        <div><dt>준비 기간</dt><dd>{review.preparation}</dd></div>
        <div><dt>결과</dt><dd>{review.result}</dd></div>
      </dl>
      <blockquote className="review__quote">
        <p>“{review.quote}”</p>
        <cite>원장 코멘트 · 예시 문구</cite>
      </blockquote>
      <p className="review__body" hidden={!open}>
        {review.body}
      </p>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "내용 접기" : "내용 더 보기"}{" "}
        <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
    </article>
  );
}

function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

function getVisibleReviewRange(track: HTMLDivElement) {
  const cards = Array.from(track.querySelectorAll<HTMLElement>(".review"));
  const trackRect = track.getBoundingClientRect();
  const left = trackRect.left + track.clientLeft;
  const right = left + track.clientWidth;
  const visible = cards.flatMap((card, index) => {
    const rect = card.getBoundingClientRect();
    const width = Math.max(0, Math.min(rect.right, right) - Math.max(rect.left, left));
    if (!width || !rect.width) return [];
    return [{
      index: index + 1,
      fraction: width / rect.width,
      centerDistance: Math.abs((Math.max(rect.left, left) + Math.min(rect.right, right)) / 2 - (left + right) / 2),
    }];
  });
  const majority = visible.filter(({ fraction }) => fraction >= 0.5);
  const range = majority.length
    ? majority
    : visible.length
      ? [visible.reduce((best, current) =>
          current.fraction > best.fraction ||
          (current.fraction === best.fraction && current.centerDistance < best.centerDistance)
            ? current
            : best,
        )]
      : [];

  return {
    visibleStart: range[0]?.index ?? 1,
    visibleEnd: range[range.length - 1]?.index ?? 1,
  };
}

function readNavigation(track: HTMLDivElement, count: number): NavigationState {
  const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
  const range = getVisibleReviewRange(track);
  return {
    available: count > 1 && maxScroll > 1,
    canPrevious: track.scrollLeft > 1,
    canNext: track.scrollLeft < maxScroll - 1,
    ...range,
    count,
  };
}

export function Reviews({ items = reviews }: { items?: Review[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const pointerPauseIntent = useRef<boolean | null>(null);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);
  const [printing, setPrinting] = useState(false);
  const trackId = useId();
  const [navigation, setNavigation] = useState<NavigationState>({
    available: false,
    canPrevious: false,
    canNext: false,
    visibleStart: 1,
    visibleEnd: 1,
    count: items.length,
  });

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) {
      setNavigation({
        available: false,
        canPrevious: false,
        canNext: false,
        visibleStart: 1,
        visibleEnd: 1,
        count: items.length,
      });
      return;
    }

    const update = () => {
      setNavigation(readNavigation(track, items.length));
    };

    update();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(track);
    track.querySelectorAll(".review").forEach((card) => observer?.observe(card));
    window.addEventListener("resize", update);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [items.length]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const print = window.matchMedia?.("print");
    const hover = window.matchMedia?.("(hover: hover)");
    const updateHover = () => { if (!hover?.matches) setHovered(false); };
    const updateMotion = () => {
      const reduced = motion?.matches ?? false;
      setReducedMotion(reduced);
      if (reduced) setPaused(true);
    };
    const updatePrint = () => setPrinting(print?.matches ?? false);
    const beforePrint = () => setPrinting(true);
    const afterPrint = () => setPrinting(print?.matches ?? false);
    const updateTab = () => setTabVisible(!document.hidden);
    updateMotion();
    updatePrint();
    updateTab();
    motion?.addEventListener?.("change", updateMotion);
    print?.addEventListener?.("change", updatePrint);
    hover?.addEventListener?.("change", updateHover);
    window.addEventListener("beforeprint", beforePrint);
    window.addEventListener("afterprint", afterPrint);
    document.addEventListener("visibilitychange", updateTab);

    let observer: IntersectionObserver | undefined;
    const updateVisibility = () => {
      const rect = section.getBoundingClientRect();
      setVisible(rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth);
    };
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
      observer.observe(section);
    } else {
      updateVisibility();
      window.addEventListener("scroll", updateVisibility, { passive: true });
      window.addEventListener("resize", updateVisibility);
    }
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("resize", updateVisibility);
      motion?.removeEventListener?.("change", updateMotion);
      print?.removeEventListener?.("change", updatePrint);
      hover?.removeEventListener?.("change", updateHover);
      window.removeEventListener("beforeprint", beforePrint);
      window.removeEventListener("afterprint", afterPrint);
      document.removeEventListener("visibilitychange", updateTab);
    };
  }, [items]);

  const autoplayActive = navigation.available && !paused && !hovered && visible && tabVisible && !reducedMotion && !printing;

  useEffect(() => {
    if (!autoplayActive) return;
    const timer = window.setInterval(() => {
      const track = trackRef.current;
      if (!track) return;
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      if (maxScroll <= 1) return;
      const firstCard = track.querySelector<HTMLElement>(".review");
      const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
      const step = (firstCard?.getBoundingClientRect().width ?? track.clientWidth) + gap;
      const left = track.scrollLeft >= maxScroll - 1 ? 0 : Math.min(maxScroll, track.scrollLeft + step);
      if (typeof track.scrollTo === "function") track.scrollTo({ left, behavior: "smooth" });
      else track.scrollLeft = left;
    }, 5000);
    return () => window.clearInterval(timer);
  }, [autoplayActive, items]);

  const moveTo = (position: "previous" | "next" | "start" | "end") => {
    const track = trackRef.current;
    if (!track) return;
    const firstCard = track.querySelector<HTMLElement>(".review");
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    const step = (firstCard?.getBoundingClientRect().width ?? track.clientWidth) + gap;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const left =
      position === "start"
        ? 0
        : position === "end"
          ? maxScroll
          : track.scrollLeft + (position === "next" ? step : -step);
    const target = Math.max(0, Math.min(maxScroll, left));
    if (typeof track.scrollTo === "function") {
      track.scrollTo({ left: target, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    } else {
      track.scrollLeft = target;
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      target.closest('a, button, input, select, textarea, [contenteditable="true"]')
    ) {
      return;
    }

    const keyMoves: Record<string, "previous" | "next" | "start" | "end"> = {
      ArrowLeft: "previous",
      ArrowRight: "next",
      Home: "start",
      End: "end",
    };
    const position = keyMoves[event.key];
    if (!position) return;
    event.preventDefault();
    setPaused(true);
    moveTo(position);
  };

  return (
    <section
      id="reviews"
      ref={sectionRef}
      className="section reviews"
      onMouseEnter={() => {
        if (window.matchMedia?.("(hover: hover)").matches ?? true) setHovered(true);
      }}
      onMouseLeave={() => setHovered(false)}
      onTouchStartCapture={() => setPaused(true)}
      onWheelCapture={() => setPaused(true)}
      onKeyDownCapture={(event) => {
        if ((event.key === "Enter" || event.key === " ") &&
            event.target instanceof HTMLElement && event.target.closest(".reviews__playback")) return;
        setPaused(true);
      }}
      onClickCapture={(event) => {
        if (event.target instanceof HTMLElement && event.target.closest(".review button")) setPaused(true);
      }}
    >
      <div className="container">
        <div className="section-top">
          <div>
            <p className="eyebrow">{siteCopy.reviews.eyebrow}</p>
            <h2 tabIndex={-1}>
              {siteCopy.reviews.titleLines[0]}
              <br />
              {siteCopy.reviews.titleLines[1]}
            </h2>
          </div>
          <p>{siteCopy.reviews.description}</p>
        </div>
        {items.length ? (
          <>
            <div
              id={trackId}
              ref={trackRef}
              className={`reviews__track${items.length === 1 ? " reviews__track--single" : ""}`}
              role="region"
              aria-label="디자인 예시 후기 목록"
              tabIndex={navigation.available ? 0 : -1}
              onFocusCapture={() => setPaused(true)}
              onKeyDown={handleKeyDown}
              onScroll={() => {
                const track = trackRef.current;
                if (!track) return;
                setNavigation(readNavigation(track, items.length));
              }}
            >
              {items.map((review, i) => (
                <ReviewItem
                  key={`${review.situation}-${i}`}
                  review={review}
                  lead={i === 0}
                />
              ))}
            </div>
            {navigation.available && (
              <div className="reviews__navigation" aria-label="후기 탐색" onFocusCapture={() => setPaused(true)}>
                <span className="reviews__count" role="status" aria-live={autoplayActive ? "off" : "polite"}>
                  <span aria-hidden="true">
                    {String(navigation.visibleStart).padStart(2, "0")}
                    {navigation.visibleStart !== navigation.visibleEnd &&
                      `–${String(navigation.visibleEnd).padStart(2, "0")}`}
                    <span aria-hidden="true"> / </span>
                    {String(navigation.count).padStart(2, "0")}
                  </span>
                  <span className="reviews__count-sr-only">
                    후기 {navigation.visibleStart}번부터 {navigation.visibleEnd}번까지 표시 중, 전체 {navigation.count}개 후기
                  </span>
                </span>
                <button
                  type="button"
                  className="reviews__playback"
                  aria-controls={trackId}
                  aria-label={reducedMotion ? "모션 최소화 설정으로 후기 자동 재생 사용 불가" : paused ? "후기 자동 재생 시작" : "후기 자동 재생 일시정지"}
                  aria-disabled={reducedMotion}
                  onPointerDown={() => { pointerPauseIntent.current = !paused; }}
                  onPointerCancel={() => { pointerPauseIntent.current = null; }}
                  onClick={(event) => {
                    if (!reducedMotion) {
                      if (event.detail > 0 && pointerPauseIntent.current !== null) setPaused(pointerPauseIntent.current);
                      else setPaused((current) => !current);
                    }
                    pointerPauseIntent.current = null;
                  }}
                >
                  <span aria-hidden="true">{paused || reducedMotion ? "▶" : "Ⅱ"}</span>
                  {paused || reducedMotion ? "자동 재생" : "일시정지"}
                </button>
                <button
                  type="button"
                  className="reviews__arrow"
                  aria-label="이전 후기"
                  aria-controls={trackId}
                  aria-disabled={!navigation.canPrevious}
                  onClick={(event) => {
                    setPaused(true);
                    if (!navigation.canPrevious) {
                      event.preventDefault();
                      return;
                    }
                    moveTo("previous");
                  }}
                >
                  <span aria-hidden="true">←</span>
                </button>
                <button
                  type="button"
                  className="reviews__arrow"
                  aria-label="다음 후기"
                  aria-controls={trackId}
                  aria-disabled={!navigation.canNext}
                  onClick={(event) => {
                    setPaused(true);
                    if (!navigation.canNext) {
                      event.preventDefault();
                      return;
                    }
                    moveTo("next");
                  }}
                >
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <p>예시 후기를 준비하고 있습니다.</p>
            {inquiry}
          </div>
        )}
      </div>
    </section>
  );
}
