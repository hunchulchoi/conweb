import { act, fireEvent, render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { App } from "../App";
import { Programs } from "../features/home/Programs";
import { Reviews } from "../features/home/Reviews";
import { ContactDraftProvider } from "../features/contact/ContactDraft";

test("program selection changes detail and prefills inquiry without erasing draft", async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
  await user.type(screen.getByLabelText("이름"), "민지");
  await user.type(
    screen.getByLabelText("문의 내용"),
    "운영 과제를 함께 살펴보고 싶습니다.",
  );
  await user.click(screen.getByRole("button", { name: /입지·사업성 분석/ }));
  expect(
    screen.getAllByText("접근성·상권·진료과 적합성을 함께 비교해야 하는 상황")
      .length,
  ).toBeGreaterThan(0);
  const links = screen.getAllByRole("link", {
    name: /이 프로그램으로 문의하기/,
  });
  await user.click(links[0]);
  expect(screen.getByLabelText(/관심 프로그램/)).toHaveValue("strategy");
  expect(screen.getByLabelText("이름")).toHaveValue("민지");
  expect(screen.getByLabelText("문의 내용")).toHaveValue(
    "운영 과제를 함께 살펴보고 싶습니다.",
  );
  expect(screen.getByRole("heading", { name: "개원 상담" })).toHaveFocus();
});

test("mobile program accordion can close and open", async () => {
  const oldWidth = window.innerWidth;
  Object.defineProperty(window, "innerWidth", {
    configurable: true,
    value: 390,
  });
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <ContactDraftProvider>
        <Programs />
      </ContactDraftProvider>
    </MemoryRouter>,
  );
  const choice = screen.getByRole("button", { name: /신규 개원 컨설팅/ });
  expect(choice).toHaveAttribute("aria-expanded", "true");
  await user.click(choice);
  expect(choice).toHaveAttribute("aria-expanded", "false");
  Object.defineProperty(window, "innerWidth", {
    configurable: true,
    value: 1024,
  });
  window.dispatchEvent(new Event("resize"));
  await screen.findByRole("link", { name: /이 프로그램으로 문의하기/ });
  expect(choice).toHaveAttribute("aria-expanded", "true");
  expect(
    document.getElementById(choice.getAttribute("aria-controls")!),
  ).not.toHaveAttribute("hidden");
  Object.defineProperty(window, "innerWidth", {
    configurable: true,
    value: oldWidth,
  });
});

test("review expands its full example body", async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <Reviews />
    </MemoryRouter>,
  );
  const article = screen.getAllByRole("article")[0];
  const toggle = within(article).getByRole("button", { name: /내용 더 보기/ });
  await user.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  expect(
    within(article).getByText(
      "공간과 장비, 인력 계획을 한 번에 결정하기 어려운 상황을 가정한 예시입니다. 검토할 항목을 나누고, 먼저 확인할 일과 이후 결정할 일을 실행 순서로 정리했습니다. 실제 상담이나 수행 사례, 고객 평가를 바탕으로 한 내용이 아닙니다.",
    ),
  ).toBeVisible();
});

test("empty program and review collections offer inquiry", () => {
  render(
    <MemoryRouter>
      <ContactDraftProvider>
        <Programs items={[]} />
        <Reviews items={[]} />
      </ContactDraftProvider>
    </MemoryRouter>,
  );
  expect(
    screen.getByText("프로그램 소개를 준비하고 있습니다."),
  ).toBeInTheDocument();
  expect(
    screen.getByText("예시 후기를 준비하고 있습니다."),
  ).toBeInTheDocument();
  expect(
    screen.getAllByRole("link", { name: /상담 폼 체험하기/ }),
  ).toHaveLength(2);
});

test("medical visuals, roadmap, and example labels are rendered", () => {
  render(<MemoryRouter><App /></MemoryRouter>);
  expect(screen.getAllByText("디자인 예시 후기").length).toBeGreaterThanOrEqual(3);
  const blueprint = within(document.querySelector(".blueprint")!);
  expect(blueprint.getByText("개원 계획")).toBeInTheDocument();
  for (const name of ["입지 비교표", "접근성", "주변환경", "진료과 적합성", "운영조건", "후보 입지 비교표", "개원 준비 로드맵"]) expect(screen.getByText(name)).toBeInTheDocument();
  expect(screen.getAllByAltText(/청진기와 노트북/).length).toBeGreaterThan(0);
  expect(screen.getByAltText("병원 내부 공간 예시 이미지")).toBeInTheDocument();
});

test("desktop selection stays open and shows each program image", async () => {
  const user = userEvent.setup();
  render(<MemoryRouter><ContactDraftProvider><Programs /></ContactDraftProvider></MemoryRouter>);
  const first = screen.getByRole("button", { name: /신규 개원 컨설팅/ });
  await user.click(first);
  expect(first).toHaveAttribute("aria-expanded", "true");
  await user.click(screen.getByRole("button", { name: /입지·사업성 분석/ }));
  expect(screen.getByAltText(/청진기와 노트북/)).toBeVisible();
  await user.click(screen.getByRole("button", { name: /운영·리뉴얼/ }));
  expect(screen.getByAltText(/의료 전문가의 모습/)).toBeVisible();
  expect(screen.getByText(/예시 이미지 · 의료 현장 운영 참고/)).toBeVisible();
});

test("floating inquiry hides for editing, menu, and visible contact", async () => {
  const oldObserver = globalThis.IntersectionObserver;
  const observers: Observer[] = [];
  class Observer { targets: Element[] = []; constructor(public callback: IntersectionObserverCallback) { observers.push(this); } observe(target: Element) { this.targets.push(target); } unobserve() {} disconnect() {} }
  globalThis.IntersectionObserver = Observer as unknown as typeof IntersectionObserver;
  const user = userEvent.setup();
  render(<MemoryRouter><App /></MemoryRouter>);
  expect(screen.getByRole("link", { name: "상담 폼 체험" })).toBeInTheDocument();
  await user.click(screen.getByLabelText("이름"));
  expect(screen.queryByRole("link", { name: "상담 폼 체험" })).not.toBeInTheDocument();
  fireEvent.focusIn(document.body);
  await user.click(screen.getByRole("button", { name: "메뉴 열기" }));
  await waitFor(() => expect(screen.queryByRole("link", { name: "상담 폼 체험" })).not.toBeInTheDocument());
  await user.keyboard("{Escape}");
  const contact = document.getElementById("contact")!;
  const observer = observers.find((item) => item.targets.includes(contact))!;
  act(() => observer.callback([{ target: contact, isIntersecting: true } as unknown as IntersectionObserverEntry], observer as unknown as IntersectionObserver));
  expect(screen.queryByRole("link", { name: "상담 폼 체험" })).not.toBeInTheDocument();
  globalThis.IntersectionObserver = oldObserver;
});

test("missing animation API leaves observed content visible", () => {
  const oldObserver = globalThis.IntersectionObserver;
  class Observer { constructor(private callback: IntersectionObserverCallback) {} observe(target: Element) { this.callback([{ target, isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver); } unobserve() {} disconnect() {} }
  // Defer callback until after construction, like a browser observer.
  class DeferredObserver extends Observer { observe(target: Element) { queueMicrotask(() => super.observe(target)); } }
  globalThis.IntersectionObserver = DeferredObserver as unknown as typeof IntersectionObserver;
  render(<MemoryRouter><App /></MemoryRouter>);
  expect(within(document.querySelector(".blueprint")!).getByText("개원 계획")).toBeVisible();
  globalThis.IntersectionObserver = oldObserver;
});

test("reduced motion skips entry observers and leaves content available", () => {
  const oldObserver = globalThis.IntersectionObserver;
  const oldMatchMedia = window.matchMedia;
  const create = vi.fn();
  const observed: Element[][] = [];
  globalThis.IntersectionObserver = class {
    targets: Element[] = [];
    constructor() { create(); observed.push(this.targets); }
    observe(target: Element) { this.targets.push(target); }
    disconnect() {}
  } as unknown as typeof IntersectionObserver;
  window.matchMedia = vi.fn().mockReturnValue({ matches: true });
  render(<MemoryRouter><App /></MemoryRouter>);
  // FloatingInquiry and Reviews keep their visibility observers; reduced motion skips entry targets.
  expect(create).toHaveBeenCalledTimes(2);
  const targets = observed.flat();
  expect(targets).toEqual(expect.arrayContaining([
    document.getElementById("reviews"),
    document.getElementById("contact"),
    document.querySelector("footer"),
  ]));
  expect(targets.some((target) => target.matches(".review, .blueprint li, .trust-metrics__grid"))).toBe(false);
  expect(within(document.querySelector(".blueprint")!).getByText("개원 계획")).toBeVisible();
  globalThis.IntersectionObserver = oldObserver;
  window.matchMedia = oldMatchMedia;
});
