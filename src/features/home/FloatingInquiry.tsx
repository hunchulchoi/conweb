import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useContactDraft } from "../contact/ContactDraft";

export function FloatingInquiry() {
  const { completed } = useContactDraft();
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let contactVisible = false;
    let footerVisible = false;
    const update = () => {
      const active = document.activeElement;
      const editing =
        active instanceof HTMLElement &&
        /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName);
      const keyboard =
        !!window.visualViewport &&
        window.visualViewport.height < window.innerHeight * 0.75;
      setHidden(
        contactVisible ||
          footerVisible ||
          editing ||
          keyboard ||
          !!document.querySelector(".mobile-menu"),
      );
    };
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (entry.target.id === "contact")
                  contactVisible = entry.isIntersecting;
                else footerVisible = entry.isIntersecting;
              });
              update();
            },
            { threshold: 0 },
          );
    const contact = document.getElementById("contact");
    if (contact) observer?.observe(contact);
    const footer = document.querySelector("footer");
    if (footer) observer?.observe(footer);
    const mutation = new MutationObserver(update);
    mutation.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    window.visualViewport?.addEventListener("resize", update);
    update();
    return () => {
      observer?.disconnect();
      mutation.disconnect();
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
      window.visualViewport?.removeEventListener("resize", update);
    };
  }, []);
  return hidden || completed ? null : (
    <Link className="button floating-inquiry" to="/#contact">
      상담 폼 체험{" "}
      <span className="button__arrow" aria-hidden="true">
        ↗
      </span>
    </Link>
  );
}
