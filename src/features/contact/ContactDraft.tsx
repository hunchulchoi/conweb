import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { PropsWithChildren } from "react";

export type ContactDraft = {
  name: string;
  phone: string;
  email: string;
  programId: string;
  message: string;
  consent: boolean;
};

type ContactField = keyof ContactDraft;
type ContactDraftContextValue = {
  draft: ContactDraft;
  updateField: (field: ContactField, value: string | boolean) => void;
  resetDraft: () => void;
  completed: boolean;
  setCompleted: (completed: boolean) => void;
};

const emptyDraft: ContactDraft = {
  name: "",
  phone: "",
  email: "",
  programId: "",
  message: "",
  consent: false,
};

const ContactDraftContext = createContext<ContactDraftContextValue | null>(null);

export function ContactDraftProvider({ children }: PropsWithChildren) {
  const [draft, setDraft] = useState<ContactDraft>(emptyDraft);
  const [completed, setCompleted] = useState(false);
  const updateField = useCallback((field: ContactField, value: string | boolean) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setCompleted(false);
  }, []);
  const resetDraft = useCallback(() => {
    setDraft({ ...emptyDraft });
    setCompleted(false);
  }, []);
  const value = useMemo(
    () => ({ draft, updateField, resetDraft, completed, setCompleted }),
    [draft, updateField, resetDraft, completed],
  );
  return <ContactDraftContext.Provider value={value}>{children}</ContactDraftContext.Provider>;
}

export function useContactDraft() {
  const context = useContext(ContactDraftContext);
  if (!context) throw new Error("useContactDraft must be used within ContactDraftProvider");
  return context;
}
