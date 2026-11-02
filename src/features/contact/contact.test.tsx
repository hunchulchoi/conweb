import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { App } from "../../App";
import { describe, expect, it, vi } from "vitest";
import ContactDemo from "./ContactDemo";
import { ContactDraftProvider, useContactDraft } from "./ContactDraft";
import { validateContactDraft } from "./validation";
import type { ContactDraft } from "./ContactDraft";

const validDraft: ContactDraft = {
  name: "민지",
  phone: "010-1234-5678",
  email: "minji@example.com",
  programId: "",
  message: "운영 방향을 함께 상담하고 싶습니다.",
  consent: true,
};

describe("validateContactDraft", () => {
  it("trims name and message and accepts their inclusive length boundaries", () => {
    for (const name of ["가나", "가".repeat(30)]) {
      expect(validateContactDraft({ ...validDraft, name: ` ${name} ` })).not.toHaveProperty("name");
    }
    for (const message of ["가".repeat(10), "가".repeat(1000)]) {
      expect(validateContactDraft({ ...validDraft, message: ` ${message} ` })).not.toHaveProperty("message");
    }
  });

  it("rejects names below 2 and above 30 characters", () => {
    for (const name of ["가", "가".repeat(31)]) {
      expect(validateContactDraft({ ...validDraft, name })).toHaveProperty("name", "이름을 2~30자로 입력해 주세요.");
    }
  });

  it("normalizes phone separators and validates 9 to 11 ASCII digits", () => {
    for (const phone of ["12345678", "123456789012"]) {
      expect(validateContactDraft({ ...validDraft, phone })).toHaveProperty("phone", "연락처를 숫자 9~11자리로 입력해 주세요.");
    }
    for (const phone of ["123-456-789", "1234 567 8901"]) {
      expect(validateContactDraft({ ...validDraft, phone })).not.toHaveProperty("phone");
    }
    expect(validateContactDraft({ ...validDraft, phone: "１２３４５６７８９" })).toHaveProperty("phone");
  });

  it("checks email shape, whitespace, and maximum length", () => {
    for (const email of ["a@b", "a@@b.com", "a b@example.com", `a@${"x".repeat(250)}.com`, `a@${"b".repeat(249)}.com`]) {
      expect(validateContactDraft({ ...validDraft, email })).toHaveProperty("email", "이메일 형식을 확인해 주세요.");
    }
    expect(validateContactDraft({ ...validDraft, email: "  minji@example.com  " })).not.toHaveProperty("email");
    expect(validateContactDraft({ ...validDraft, email: `a@${"b".repeat(248)}.com` })).not.toHaveProperty("email");
  });

  it("checks message length and consent while leaving program optional", () => {
    for (const message of ["가".repeat(9), "가".repeat(1001)]) {
      expect(validateContactDraft({ ...validDraft, message })).toHaveProperty("message", "문의 내용을 10~1000자로 입력해 주세요.");
    }
    expect(validateContactDraft({ ...validDraft, consent: false })).toHaveProperty("consent", "데모 동의 항목을 확인해 주세요.");
    expect(validateContactDraft({ ...validDraft, programId: "" })).toEqual({});
  });
});

function renderContact(initialEntries = ["/"]) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <ContactDraftProvider>
        <ContactDemo />
      </ContactDraftProvider>
    </MemoryRouter>,
  );
}

function LocationProbe() { const location = useLocation(); return <output data-testid="location-probe">{location.pathname}{location.search}{location.hash}</output>; }

function ProgramPrefill() {
  const { updateField } = useContactDraft();
  return <button type="button" onClick={() => updateField("programId", "strategy")}>프로그램에서 문의하기</button>;
}

async function fillValidForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("이름"), validDraft.name);
  await user.type(screen.getByLabelText("연락처"), validDraft.phone);
  await user.type(screen.getByLabelText("이메일"), validDraft.email);
  await user.type(screen.getByLabelText("문의 내용"), validDraft.message);
  await user.click(screen.getByRole("checkbox", { name: /데모 동의/ }));
}

describe("ContactDemo", () => {
  it("shows submit errors and focuses the first invalid field", async () => {
    const user = userEvent.setup();
    renderContact();
    await user.click(screen.getByRole("button", { name: "데모 입력 완료 확인" }));
    expect(screen.getByRole("alert")).toHaveTextContent("입력 내용을 확인해 주세요.");
    expect(screen.getByLabelText("이름")).toHaveFocus();
    expect(screen.getByLabelText("이름")).toHaveAttribute("aria-invalid", "true");
  });

  it("clears corrected errors, shows demo completion, and resets to the first input", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const setItemSpy = vi.spyOn(Storage.prototype, "setItem");
    renderContact();
    await user.click(screen.getByRole("button", { name: "데모 입력 완료 확인" }));
    await fillValidForm(user);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "데모 입력 완료 확인" }));
    const done = screen.getByText("데모 입력 확인이 끝났습니다. 실제 상담 신청은 접수되지 않았습니다.");
    expect(done).toBeInTheDocument();
    expect(done).toHaveFocus();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(setItemSpy).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "다시 작성하기" }));
    expect(screen.getByLabelText("이름")).toHaveFocus();
    expect(screen.getByLabelText("이름")).toHaveValue("");
    expect(screen.getByRole("checkbox", { name: /데모 동의/ })).not.toBeChecked();
    fetchSpy.mockRestore();
    setItemSpy.mockRestore();
  });

  it("keeps completion in memory across policy and home/program navigation without refocusing it", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={["/"]}><App /></MemoryRouter>);
    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: "데모 입력 완료 확인" }));
    const done = screen.getByText("데모 입력 확인이 끝났습니다. 실제 상담 신청은 접수되지 않았습니다.");
    expect(done).toHaveFocus();

    await user.click(screen.getByRole("link", { name: "개인정보처리방침" }));
    expect(screen.getByRole("heading", { name: "개인정보처리방침 초안" })).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "CONWEB 홈" }));
    expect(screen.getByText("데모 입력 확인이 끝났습니다. 실제 상담 신청은 접수되지 않았습니다.")).toBeInTheDocument();
    expect(screen.getByText("데모 입력 확인이 끝났습니다. 실제 상담 신청은 접수되지 않았습니다.")).not.toHaveFocus();

    await user.click(screen.getByRole("link", { name: "이용약관" }));
    await user.click(screen.getByRole("link", { name: "메인 복귀" }));
    expect(screen.getByText("데모 입력 확인이 끝났습니다. 실제 상담 신청은 접수되지 않았습니다.")).toBeInTheDocument();
    expect(screen.getByText("데모 입력 확인이 끝났습니다. 실제 상담 신청은 접수되지 않았습니다.")).not.toHaveFocus();

    await user.click(screen.getByRole("link", { name: "이용약관" }));
    await user.click(within(screen.getByRole("navigation", { name: "주요 메뉴" })).getByRole("link", { name: "프로그램" }));
    expect(screen.getByText("데모 입력 확인이 끝났습니다. 실제 상담 신청은 접수되지 않았습니다.")).toBeInTheDocument();
    expect(screen.getByText("데모 입력 확인이 끝났습니다. 실제 상담 신청은 접수되지 않았습니다.")).not.toHaveFocus();
    expect(window.location.hash).toBe("");
  });

  it("updates invalid field feedback as the user edits it", async () => {
    const user = userEvent.setup();
    renderContact();
    const name = screen.getByLabelText("이름");
    await user.type(name, "가");
    await user.tab();
    expect(screen.getByText("이름을 2~30자로 입력해 주세요.")).toBeInTheDocument();
    await user.type(name, "나");
    expect(screen.queryByText("이름을 2~30자로 입력해 주세요.")).not.toBeInTheDocument();
  });

  it("uses telephone input semantics and disables autofill for demo personal fields", () => {
    renderContact();
    const phone = screen.getByLabelText("연락처");
    expect(phone).toHaveAttribute("type", "tel");
    expect(phone).toHaveAttribute("inputmode", "tel");
    for (const field of ["이름", "연락처", "이메일", "문의 내용"]) {
      expect(screen.getByLabelText(field)).toHaveAttribute("autocomplete", "off");
    }
  });

  it("program prefilling preserves other inputs", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ContactDraftProvider>
          <ContactDemo />
          <ProgramPrefill />
        </ContactDraftProvider>
      </MemoryRouter>,
    );
    await user.type(screen.getByLabelText("이름"), "민지");
    await user.type(screen.getByLabelText("연락처"), "01012345678");
    await user.click(screen.getByRole("button", { name: "프로그램에서 문의하기" }));
    expect(screen.getByLabelText(/관심 프로그램/)).toHaveValue("strategy");
    expect(screen.getByLabelText("이름")).toHaveValue("민지");
    expect(screen.getByLabelText("연락처")).toHaveValue("01012345678");
  });

  it("returns completed state to the form when a program is prefetched and keeps other fields", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ContactDraftProvider>
          <ContactDemo />
          <ProgramPrefill />
        </ContactDraftProvider>
      </MemoryRouter>,
    );
    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: "데모 입력 완료 확인" }));
    expect(screen.getByText("데모 입력 확인이 끝났습니다. 실제 상담 신청은 접수되지 않았습니다.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "프로그램에서 문의하기" }));
    expect(screen.getByRole("button", { name: "데모 입력 완료 확인" })).toBeInTheDocument();
    expect(screen.getByLabelText("이름")).toHaveValue(validDraft.name);
    expect(screen.getByLabelText("연락처")).toHaveValue(validDraft.phone);
    expect(screen.getByLabelText("이메일")).toHaveValue(validDraft.email);
    expect(screen.getByLabelText(/관심 프로그램/)).toHaveValue("strategy");
    expect(screen.getByLabelText("문의 내용")).toHaveValue(validDraft.message);
    expect(screen.getByRole("checkbox", { name: /데모 동의/ })).toBeChecked();
  });

  it("retains draft through privacy navigation and makes no transmission or persistent writes", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const setItemSpy = vi.spyOn(Storage.prototype, "setItem");
    const consoleSpies = [vi.spyOn(console, "log"), vi.spyOn(console, "info"), vi.spyOn(console, "warn"), vi.spyOn(console, "error")];
    const openSpy = vi.spyOn(XMLHttpRequest.prototype, "open");
    const sendBeaconDescriptor = Object.getOwnPropertyDescriptor(navigator, "sendBeacon");
    const sendBeaconSpy = vi.fn();
    Object.defineProperty(navigator, "sendBeacon", { configurable: true, value: sendBeaconSpy });
    window.history.replaceState(null, "", "/");
    render(<MemoryRouter initialEntries={["/"]}><App /><LocationProbe /></MemoryRouter>);
    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: "데모 입력 완료 확인" }));
    expect(screen.getByTestId("location-probe")).toHaveTextContent(/^\/$/);
    await user.click(screen.getByRole("link", { name: "개인정보처리방침" }));
    expect(screen.getByRole("heading", { name: "개인정보처리방침 초안" })).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "CONWEB 홈" }));
    expect(screen.getByText("데모 입력 확인이 끝났습니다. 실제 상담 신청은 접수되지 않았습니다.")).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(setItemSpy).not.toHaveBeenCalled();
    expect(consoleSpies.every((spy) => !spy.mock.calls.length)).toBe(true);
    expect(sendBeaconSpy).not.toHaveBeenCalled();
    expect(openSpy).not.toHaveBeenCalled();
    expect(screen.getByTestId("location-probe")).toHaveTextContent(/^\/$/);
    expect(window.location.search).toBe("");
    expect(window.location.hash).toBe("");
    fetchSpy.mockRestore();
    setItemSpy.mockRestore();
    consoleSpies.forEach((spy) => spy.mockRestore());
    openSpy.mockRestore();
    if (sendBeaconDescriptor) Object.defineProperty(navigator, "sendBeacon", sendBeaconDescriptor);
    else Reflect.deleteProperty(navigator, "sendBeacon");
  });

  it("places the demo warning before all inputs and labels every control", () => {
    renderContact();
    const section = screen.getByRole("region", { name: "개원 상담" });
    const warning = within(section).getByText("프론트엔드 데모입니다. 입력 내용은 전송·저장되지 않습니다. 실제 개인정보 대신 예시 값을 입력해 주세요.");
    const inputs = within(section).getByLabelText("이름");
    expect(warning.compareDocumentPosition(inputs) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    for (const label of ["이름", "연락처", "이메일", "문의 내용"]) {
      expect(within(section).getByLabelText(label)).toBeInTheDocument();
    }
    expect(within(section).getByLabelText("문의 내용")).toHaveAttribute(
      "placeholder",
      "개원 예정 지역, 진료과, 목표 시기와 궁금한 점을 알려주세요.",
    );
    expect(within(section).getByLabelText(/관심 프로그램/)).toBeInTheDocument();
  });
});
