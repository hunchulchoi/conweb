import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../../components/Button";
import { programs, siteCopy } from "../../content/site";
import { useContactDraft } from "./ContactDraft";
import type { ContactDraft } from "./ContactDraft";
import { validateContactDraft } from "./validation";
import type { ContactErrors } from "./validation";
import "./contact.css";

type TextField = Exclude<keyof ContactDraft, "consent">;

const fieldOrder: (keyof ContactDraft)[] = ["name", "phone", "email", "programId", "message", "consent"];
const labels: Record<TextField, string> = {
  name: "이름",
  phone: "연락처",
  email: "이메일",
  programId: "관심 프로그램",
  message: "문의 내용",
};

export default function ContactDemo() {
  const { draft, updateField, resetDraft, completed, setCompleted } = useContactDraft();
  const [touched, setTouched] = useState<Set<keyof ContactDraft>>(() => new Set());
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [resetFocusPending, setResetFocusPending] = useState(false);
  const [completionFocusPending, setCompletionFocusPending] = useState(false);
  const firstInputRef = useRef<HTMLInputElement>(null);
  const completionRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (completed && completionFocusPending) {
      completionRef.current?.focus();
      setCompletionFocusPending(false);
    }
    else if (resetFocusPending) {
      firstInputRef.current?.focus();
      setResetFocusPending(false);
    }
  }, [completed, completionFocusPending, resetFocusPending]);

  function handleChange(field: keyof ContactDraft, value: string | boolean) {
    updateField(field, value);
    if (submitted || touched.has(field)) {
      const nextDraft = { ...draft, [field]: value } as ContactDraft;
      const currentErrors = validateContactDraft(nextDraft);
      setErrors((current) => {
        const next = { ...current };
        if (currentErrors[field]) next[field] = currentErrors[field];
        else delete next[field];
        return next;
      });
    }
  }

  function handleBlur(field: keyof ContactDraft) {
    setTouched((current) => new Set(current).add(field));
    const fieldError = validateContactDraft(draft)[field];
    setErrors((current) => {
      const next = { ...current };
      if (fieldError) next[field] = fieldError;
      else delete next[field];
      return next;
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setTouched(new Set(fieldOrder));
    const nextErrors = validateContactDraft(draft);
    setErrors(nextErrors);
    const firstInvalid = fieldOrder.find((field) => nextErrors[field]);
    if (firstInvalid) {
      document.getElementById(`contact-${firstInvalid}`)?.focus();
      return;
    }
    setCompletionFocusPending(true);
    setCompleted(true);
  }

  function handleReset() {
    resetDraft();
    setErrors({});
    setTouched(new Set());
    setSubmitted(false);
    setResetFocusPending(true);
  }

  return (
    <section className="contact section" id="contact" aria-labelledby="contact-title">
      <div className="container contact__layout">
        <div className="contact__intro">
          <p className="eyebrow">{siteCopy.contact.eyebrow}</p>
          <h2 id="contact-title">{siteCopy.contact.title}</h2>
          <p className="contact__description">{siteCopy.contact.description}</p>
        </div>
        <div className="contact__form-area">
          <p className="contact__notice">
            프론트엔드 데모입니다. 입력 내용은 전송·저장되지 않습니다. 실제 개인정보 대신 예시 값을 입력해 주세요.
          </p>
          {completed ? (
            <div className="contact__complete" aria-live="polite">
              <p ref={completionRef} tabIndex={-1} role="status">
                데모 입력 확인이 끝났습니다. 실제 상담 신청은 접수되지 않았습니다.
              </p>
              <Button type="button" onClick={handleReset}>다시 작성하기</Button>
            </div>
          ) : (
            <form className="contact__form" noValidate onSubmit={handleSubmit}>
              {submitted && Object.keys(errors).length > 0 && (
                <div className="contact__error-summary" role="alert" aria-live="assertive">
                  입력 내용을 확인해 주세요.
                </div>
              )}
              <div className="contact__fields">
                {(["name", "phone"] as const).map((field, index) => (
                  <div className="contact__field" key={field}>
                    <label htmlFor={`contact-${field}`}>{labels[field]}</label>
                    <input
                      ref={index === 0 ? firstInputRef : undefined}
                      id={`contact-${field}`}
                      name={field}
                      type={field === "phone" ? "tel" : "text"}
                      inputMode={field === "phone" ? "tel" : undefined}
                      autoComplete="off"
                      value={draft[field]}
                      onChange={(event) => handleChange(field, event.target.value)}
                      onBlur={() => handleBlur(field)}
                      aria-invalid={Boolean(errors[field])}
                      aria-describedby={errors[field] ? `contact-${field}-error` : undefined}
                    />
                    {errors[field] && <p className="contact__field-error" id={`contact-${field}-error`}>{errors[field]}</p>}
                  </div>
                ))}
                <div className="contact__field contact__field--full">
                  <label htmlFor="contact-email">{labels.email}</label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="off"
                    value={draft.email}
                    onChange={(event) => handleChange("email", event.target.value)}
                    onBlur={() => handleBlur("email")}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "contact-email-error" : undefined}
                  />
                  {errors.email && <p className="contact__field-error" id="contact-email-error">{errors.email}</p>}
                </div>
                <div className="contact__field contact__field--full">
                  <label htmlFor="contact-programId">{labels.programId}<span className="contact__optional">선택</span></label>
                  <select
                    id="contact-programId"
                    name="programId"
                    value={draft.programId}
                    onChange={(event) => handleChange("programId", event.target.value)}
                    onBlur={() => handleBlur("programId")}
                    aria-invalid={Boolean(errors.programId)}
                    aria-describedby={errors.programId ? "contact-programId-error" : undefined}
                  >
                    <option value="">관심 프로그램을 선택해 주세요</option>
                    {programs.map((program) => <option key={program.id} value={program.id}>{program.title}</option>)}
                  </select>
                  {errors.programId && <p className="contact__field-error" id="contact-programId-error">{errors.programId}</p>}
                </div>
                <div className="contact__field contact__field--full">
                  <label htmlFor="contact-message">{labels.message}</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={6}
                    maxLength={1000}
                    autoComplete="off"
                    placeholder={siteCopy.contact.messagePlaceholder}
                    value={draft.message}
                    onChange={(event) => handleChange("message", event.target.value)}
                    onBlur={() => handleBlur("message")}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? "contact-message-error contact-message-count" : "contact-message-count"}
                  />
                  <div className="contact__message-meta">
                    {errors.message && <p className="contact__field-error" id="contact-message-error">{errors.message}</p>}
                    <p className="contact__count" id="contact-message-count">{draft.message.length} / 1000자</p>
                  </div>
                </div>
                <div className="contact__field contact__field--full">
                  <div className="contact__consent-row">
                    <input
                      id="contact-consent"
                      name="consent"
                      type="checkbox"
                      checked={draft.consent}
                      onChange={(event) => handleChange("consent", event.target.checked)}
                      onBlur={() => handleBlur("consent")}
                      aria-invalid={Boolean(errors.consent)}
                      aria-describedby={errors.consent ? "contact-consent-help contact-consent-error" : "contact-consent-help"}
                    />
                    <label htmlFor="contact-consent">데모 동의 항목을 확인했습니다. (실제 개인정보 수집 동의가 아닙니다.)</label>
                  </div>
                  <p className="contact__consent-help" id="contact-consent-help">
                    <Link to="/privacy">개인정보처리방침</Link>을 확인할 수 있습니다.
                  </p>
                  {errors.consent && <p className="contact__field-error" id="contact-consent-error">{errors.consent}</p>}
                </div>
              </div>
              <Button type="submit" className="contact__submit">데모 입력 완료 확인</Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
