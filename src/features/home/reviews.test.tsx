import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test, vi } from "vitest";
import { reviews } from "../../content/site";
import { Reviews } from "./Reviews";

const originalClientWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "clientWidth");
const originalScrollWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "scrollWidth");
const originalScrollTo = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "scrollTo");
const originalGetBoundingClientRect = Object.getOwnPropertyDescriptor(Element.prototype, "getBoundingClientRect");

afterEach(() => {
  if (originalClientWidth) Object.defineProperty(HTMLElement.prototype, "clientWidth", originalClientWidth);
  if (originalScrollWidth) Object.defineProperty(HTMLElement.prototype, "scrollWidth", originalScrollWidth);
  if (originalScrollTo) Object.defineProperty(HTMLElement.prototype, "scrollTo", originalScrollTo);
  else delete (HTMLElement.prototype as { scrollTo?: unknown }).scrollTo;
  if (originalGetBoundingClientRect) {
    Object.defineProperty(Element.prototype, "getBoundingClientRect", originalGetBoundingClientRect);
  }
});

function mockOverflowingTrack({
  clientWidth = 300,
  scrollWidth = 950,
  cardWidth = 240,
  gap = 20,
} = {}) {
  Object.defineProperty(HTMLElement.prototype, "clientWidth", {
    configurable: true,
    get() {
      return this.classList.contains("reviews__track") ? clientWidth : 0;
    },
  });
  Object.defineProperty(HTMLElement.prototype, "scrollWidth", {
    configurable: true,
    get() {
      return this.classList.contains("reviews__track") ? scrollWidth : 0;
    },
  });
  Object.defineProperty(Element.prototype, "getBoundingClientRect", {
    configurable: true,
    value(this: HTMLElement) {
      const track = this.classList.contains("reviews__track") ? this : this.closest<HTMLElement>(".reviews__track");
      if (!track) return new DOMRect();
      if (this === track) return new DOMRect(0, 0, clientWidth, 200);
      const cards = Array.from(track.querySelectorAll<HTMLElement>(".review"));
      const index = cards.indexOf(this);
      const left = index * (cardWidth + gap) - track.scrollLeft;
      return new DOMRect(left, 0, cardWidth, 320);
    },
  });
  const scrollTo = vi.fn(function (this: HTMLElement, { left }: ScrollToOptions) {
    this.scrollLeft = left ?? 0;
    fireEvent.scroll(this);
  });
  Object.defineProperty(HTMLElement.prototype, "scrollTo", { configurable: true, value: scrollTo });
  return scrollTo;
}

test("overflow controls report majority-visible cards at both scroll boundaries", () => {
  const scrollTo = mockOverflowingTrack();
  render(
    <MemoryRouter>
      <Reviews />
    </MemoryRouter>,
  );

  const track = screen.getByRole("region", { name: "디자인 예시 후기 목록" });
  const previous = screen.getByRole("button", { name: "이전 후기" });
  const next = screen.getByRole("button", { name: "다음 후기" });
  expect(previous).toHaveAttribute("aria-disabled", "true");
  expect(next).toHaveAttribute("aria-disabled", "false");
  expect(screen.getByRole("status")).toHaveTextContent("후기 1번부터 1번까지 표시 중, 전체 3개 후기");
  expect(screen.getByRole("status")).toHaveTextContent("01 / 03");

  fireEvent.keyDown(track, { key: "End" });
  expect(scrollTo).toHaveBeenCalledWith({ left: 650, behavior: "smooth" });
  expect(previous).toHaveAttribute("aria-disabled", "false");
  expect(next).toHaveAttribute("aria-disabled", "true");
  expect(screen.getByRole("status")).toHaveTextContent("후기 3번부터 3번까지 표시 중, 전체 3개 후기");

  track.scrollLeft = 0;
  fireEvent.scroll(track);
  expect(previous).toHaveAttribute("aria-disabled", "true");
  expect(next).toHaveAttribute("aria-disabled", "false");
});

test("boundary arrows keep focus and ignore keyboard activation while reverse navigation works", async () => {
  const user = userEvent.setup();
  const scrollTo = mockOverflowingTrack();
  render(
    <MemoryRouter>
      <Reviews />
    </MemoryRouter>,
  );

  const track = screen.getByRole("region", { name: "디자인 예시 후기 목록" });
  const previous = screen.getByRole("button", { name: "이전 후기" });
  const next = screen.getByRole("button", { name: "다음 후기" });

  next.focus();
  track.scrollLeft = 650;
  fireEvent.scroll(track);
  expect(next).toHaveAttribute("aria-disabled", "true");
  expect(document.activeElement).toBe(next);
  const callsAtEnd = scrollTo.mock.calls.length;
  await user.keyboard("{Enter}");
  expect(scrollTo).toHaveBeenCalledTimes(callsAtEnd);
  expect(document.activeElement).toBe(next);

  await user.click(previous);
  expect(scrollTo).toHaveBeenCalledWith({ left: 410, behavior: "smooth" });

  previous.focus();
  track.scrollLeft = 0;
  fireEvent.scroll(track);
  expect(previous).toHaveAttribute("aria-disabled", "true");
  expect(document.activeElement).toBe(previous);
  const callsAtStart = scrollTo.mock.calls.length;
  await user.keyboard(" ");
  expect(scrollTo).toHaveBeenCalledTimes(callsAtStart);
  expect(document.activeElement).toBe(previous);

  await user.click(next);
  expect(scrollTo).toHaveBeenLastCalledWith({ left: 240, behavior: "smooth" });
});

test("desktop counter excludes a small card sliver and reports the cards mostly visible at the end", () => {
  const scrollTo = mockOverflowingTrack({ clientWidth: 1200, scrollWidth: 1640, cardWidth: 520 });
  render(
    <MemoryRouter>
      <Reviews />
    </MemoryRouter>,
  );
  const track = screen.getByRole("region", { name: "디자인 예시 후기 목록" });
  expect(screen.getByRole("status")).toHaveTextContent("후기 1번부터 2번까지 표시 중, 전체 3개 후기");
  expect(screen.getByRole("status")).toHaveTextContent("01–02 / 03");
  fireEvent.keyDown(track, { key: "End" });
  expect(scrollTo).toHaveBeenCalledWith({ left: 440, behavior: "smooth" });
  expect(screen.getByRole("status")).toHaveTextContent("후기 2번부터 3번까지 표시 중, 전체 3개 후기");
  expect(screen.getByRole("status")).toHaveTextContent("02–03 / 03");
});

test("oversized cards use the dominant visible card when neither reaches half visibility", () => {
  mockOverflowingTrack({ clientWidth: 300, scrollWidth: 1900, cardWidth: 620, gap: 20 });
  render(
    <MemoryRouter>
      <Reviews />
    </MemoryRouter>,
  );

  expect(screen.getByRole("status")).toHaveTextContent("후기 1번부터 1번까지 표시 중, 전체 3개 후기");
});

test("counter recalculates the majority-visible range after a viewport resize", () => {
  mockOverflowingTrack({ clientWidth: 300, scrollWidth: 950, cardWidth: 240 });
  render(
    <MemoryRouter>
      <Reviews />
    </MemoryRouter>,
  );
  const track = screen.getByRole("region", { name: "디자인 예시 후기 목록" });
  expect(screen.getByRole("status")).toHaveTextContent("01 / 03");

  Object.defineProperty(track, "clientWidth", { configurable: true, value: 520 });
  track.getBoundingClientRect = () => new DOMRect(0, 0, 520, 200);
  fireEvent.resize(window);

  expect(screen.getByRole("status")).toHaveTextContent("후기 1번부터 2번까지 표시 중, 전체 3개 후기");
  expect(screen.getByRole("status")).toHaveTextContent("01–02 / 03");
});

test("single review has no carousel controls and keeps expand behavior", () => {
  render(
    <MemoryRouter>
      <Reviews items={[reviews[0]]} />
    </MemoryRouter>,
  );

  expect(screen.queryByRole("button", { name: "다음 후기" })).not.toBeInTheDocument();
  expect(screen.getByText("진료과").nextSibling).toHaveTextContent("내과");
  expect(screen.getByText("지역").nextSibling).toHaveTextContent("서울 · 마포구");
  expect(screen.getByText("준비 기간").nextSibling).toHaveTextContent("예시 · 8주");
  expect(screen.getByText("결과").nextSibling).toHaveTextContent("예시 · 준비 항목과 실행 순서 정리");
  expect(screen.getByText("실제 수행 사례 아님")).toBeInTheDocument();
  expect(screen.getByText(/원장 코멘트 · 예시 문구/)).toBeInTheDocument();
  const toggle = screen.getByRole("button", { name: /내용 더 보기/ });
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText(/공간과 장비, 인력 계획/)).toBeInTheDocument();
});

test("empty reviews show the preparation message and contact link", () => {
  render(
    <MemoryRouter>
      <Reviews items={[]} />
    </MemoryRouter>,
  );

  expect(screen.getByText("예시 후기를 준비하고 있습니다.")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /상담 폼 체험하기/ })).toBeInTheDocument();
  expect(screen.queryByRole("region", { name: "디자인 예시 후기 목록" })).not.toBeInTheDocument();
});

test("all example bodies remain in the document for the print layout", () => {
  const { container } = render(
    <MemoryRouter>
      <Reviews />
    </MemoryRouter>,
  );

  const bodies = container.querySelectorAll(".review__body");
  expect(bodies).toHaveLength(3);
  expect(Array.from(bodies).every((body) => body.hasAttribute("hidden"))).toBe(true);
});
