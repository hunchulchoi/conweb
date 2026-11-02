import type { ContactDraft } from "./ContactDraft";

export type ContactField = keyof ContactDraft;
export type ContactErrors = Partial<Record<ContactField, string>>;

export function validateContactDraft(draft: ContactDraft): ContactErrors {
  const errors: ContactErrors = {};
  const name = draft.name.trim();
  const phone = draft.phone.replace(/[\s-]/g, "");
  const email = draft.email.trim();
  const message = draft.message.trim();

  if (name.length < 2 || name.length > 30) errors.name = "이름을 2~30자로 입력해 주세요.";
  if (!/^\d{9,11}$/.test(phone)) errors.phone = "연락처를 숫자 9~11자리로 입력해 주세요.";
  if (
    email.length > 254 ||
    /\s/.test(email) ||
    (email.match(/@/g) ?? []).length !== 1 ||
    !/^[^@]+@[^@]+\.[^@]+$/.test(email)
  ) errors.email = "이메일 형식을 확인해 주세요.";
  if (message.length < 10 || message.length > 1000) errors.message = "문의 내용을 10~1000자로 입력해 주세요.";
  if (!draft.consent) errors.consent = "데모 동의 항목을 확인해 주세요.";
  return errors;
}
