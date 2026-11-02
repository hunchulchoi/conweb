import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { App } from "../App";
import { vi } from "vitest";

test("navigates between policy drafts and home", async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>,
  );
  await user.click(within(screen.getByRole("contentinfo")).getByRole("link", { name: "개인정보처리방침" }));
  expect(
    screen.getByRole("heading", { name: "개인정보처리방침 초안" }),
  ).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "이용약관" }));
  expect(
    screen.getByRole("heading", { name: "이용약관 초안" }),
  ).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "CONWEB 홈" }));
  expect(
    screen.getByRole("heading", { name: "진료에 집중할 수 있도록, 개원의 결정을 함께 정리합니다." }),
  ).toBeInTheDocument();
});

test("mobile menu traps focus, closes on Escape, and restores focus", async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
  const trigger = screen.getByRole("button", { name: "메뉴 열기" });
  await user.click(trigger);
  const close = screen.getByRole("button", { name: "메뉴 닫기" });
  expect(close).toHaveFocus();
  await user.tab({ shift: true });
  expect(
    within(screen.getByRole("dialog")).getByRole("link", { name: "문의하기" }),
  ).toHaveFocus();
  await user.keyboard("{Escape}");
  expect(trigger).toHaveFocus();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("repeated navigation to the same anchor scrolls each time", async () => {
  const user = userEvent.setup();
  const scroll = vi.spyOn(Element.prototype, "scrollIntoView");
  render(<MemoryRouter><App /></MemoryRouter>);
  const link = within(screen.getByRole("navigation", { name: "주요 메뉴" })).getByRole("link", { name: "소개" });
  await user.click(link);
  expect(scroll).toHaveBeenCalledTimes(1);
  await user.click(link);
  expect(scroll).toHaveBeenCalledTimes(2);
  scroll.mockRestore();
});

test("malformed percent-encoded hashes do not crash", () => {
  render(<MemoryRouter initialEntries={["/#%E0%A4%A"]}><App /></MemoryRouter>);
  expect(screen.getByRole("heading", { name: "진료에 집중할 수 있도록, 개원의 결정을 함께 정리합니다." })).toBeInTheDocument();
});

test("menu wraps forward, isolates background, and restores it on link selection", async () => {
  const user = userEvent.setup();
  render(<MemoryRouter><App /></MemoryRouter>);
  const main = screen.getByRole("main");
  const footer = document.querySelector("footer")!;
  footer.setAttribute("inert", "");
  document.body.style.overflow = "auto";
  const trigger = screen.getByRole("button", { name: "메뉴 열기" });
  await user.click(trigger);
  expect(main).toHaveAttribute("inert");
  expect(footer).toHaveAttribute("inert");
  expect(document.body.style.overflow).toBe("hidden");
  const dialog = screen.getByRole("dialog");
  const last = within(dialog).getByRole("link", { name: "문의하기" });
  last.focus();
  await user.tab();
  expect(within(dialog).getByRole("button", { name: "메뉴 닫기" })).toHaveFocus();
  await user.click(within(dialog).getByRole("link", { name: "소개" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "진료에 집중할 수 있도록, 개원의 결정을 함께 정리합니다." })).toHaveFocus();
  expect(main).not.toHaveAttribute("inert");
  expect(footer).toHaveAttribute("inert");
  expect(document.body.style.overflow).toBe("auto");
  footer.removeAttribute("inert");
  document.body.style.overflow = "";
});

test("resizing to desktop closes menu and restores background", async () => {
  const user = userEvent.setup();
  const originalWidth = window.innerWidth;
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 500 });
  render(<MemoryRouter><App /></MemoryRouter>);
  const trigger = screen.getByRole("button", { name: "메뉴 열기" });
  await user.click(trigger);
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 1024 });
  fireEvent(window, new Event("resize"));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "CONWEB 홈" })).toHaveFocus();
  expect(screen.getByRole("main")).not.toHaveAttribute("inert");
  expect(document.body.style.overflow).toBe("");
  Object.defineProperty(window, "innerWidth", { configurable: true, value: originalWidth });
});

test("policy return to an anchor focuses the destination heading", async () => {
  const user = userEvent.setup();
  render(<MemoryRouter initialEntries={["/privacy"]}><App /></MemoryRouter>);
  await user.click(within(screen.getByRole("navigation", { name: "주요 메뉴" })).getByRole("link", { name: "소개" }));
  expect(screen.getByRole("heading", { name: "진료에 집중할 수 있도록, 개원의 결정을 함께 정리합니다." })).toHaveFocus();
});
