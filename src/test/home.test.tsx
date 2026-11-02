import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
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
    "운영 방향을 함께 상담하고 싶습니다.",
  );
  await user.click(screen.getByRole("button", { name: /실행 전략/ }));
  expect(
    screen.getAllByText("목표를 실행 가능한 계획으로 연결해야 하는 상황")
      .length,
  ).toBeGreaterThan(0);
  const links = screen.getAllByRole("link", {
    name: /이 프로그램으로 문의하기/,
  });
  await user.click(links[0]);
  expect(screen.getByLabelText(/관심 프로그램/)).toHaveValue("strategy");
  expect(screen.getByLabelText("이름")).toHaveValue("민지");
  expect(screen.getByLabelText("문의 내용")).toHaveValue(
    "운영 방향을 함께 상담하고 싶습니다.",
  );
  expect(screen.getByRole("heading", { name: "상담 문의" })).toHaveFocus();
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
  const choice = screen.getByRole("button", { name: /현황 진단/ });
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
  expect(within(article).getByText(/여러 과제를 한눈에/)).toBeInTheDocument();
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
