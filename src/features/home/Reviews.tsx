import { useId, useLayoutEffect, useRef, useState } from "react";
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
  const trackRef = useRef<HTMLDivElement>(null);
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
    if (!track) return;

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
    track.scrollTo({
      left: Math.max(0, Math.min(maxScroll, left)),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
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
    moveTo(position);
  };

  return (
    <section id="reviews" className="section reviews">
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
              <div className="reviews__navigation" aria-label="후기 탐색">
                <span className="reviews__count" role="status" aria-live="polite">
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
                  className="reviews__arrow"
                  aria-label="이전 후기"
                  aria-controls={trackId}
                  aria-disabled={!navigation.canPrevious}
                  onClick={(event) => {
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
