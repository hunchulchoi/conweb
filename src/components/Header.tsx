import { useEffect, useRef, useState } from "react";
import { siteCopy } from "../content/site";
import { Link, useLocation } from "react-router-dom";
import { BrandLogo } from "./BrandLogo";

const links = [
  ["about", "소개"],
  ["programs", "프로그램"],
  ["process", "진행 과정"],
  ["reviews", "후기"],
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("top");
  const [scrolled, setScrolled] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const resizedToDesktop = useRef(false);
  const location = useLocation();

  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > Math.max(100, window.innerHeight - 100));
      if (location.pathname !== "/") return;
      let active = "top";
      let closestTop = -Infinity;
      for (const id of [...links.map(([id]) => id), "contact"]) {
        const section = document.getElementById(id);
        if (section) {
          const top = section.getBoundingClientRect().top;
          if (top <= 150 && top > closestTop) {
            active = id;
            closestTop = top;
          }
        }
      }
      setCurrent(active);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const background = Array.from(document.querySelectorAll<HTMLElement>("main, footer, .site-header, .skip-link"));
    const previousInert = background.map((element) => element.hasAttribute("inert"));
    background.forEach((element) => element.setAttribute("inert", ""));
    const onResize = () => { if (window.innerWidth >= 1024) { resizedToDesktop.current = true; setOpen(false); } };
    window.addEventListener("resize", onResize);
    document.body.style.overflow = "hidden";
    const menu = dialog.current;
    const focusable = () =>
      Array.from(
        menu?.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled])",
        ) ?? [],
      );
    focusable()[0]?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (!items.length) return;
      const first = items[0],
        last = items[items.length - 1];
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          !menu?.contains(document.activeElement))
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last ||
          !menu?.contains(document.activeElement))
      ) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      background.forEach((element, index) => { if (!previousInert[index]) element.removeAttribute("inert"); });
      window.removeEventListener("resize", onResize);
      document.removeEventListener("keydown", onKeyDown);
      if (resizedToDesktop.current) document.querySelector<HTMLElement>(".site-header .brand")?.focus();
      else trigger.current?.focus();
      resizedToDesktop.current = false;
    };
  }, [open]);

  const navLinks = (mobile = false) =>
    links.map(([id, label]) => (
      <Link
        key={id}
        to={{ pathname: "/", hash: `#${id}` }}
        aria-current={
          location.pathname === "/" && current === id ? "location" : undefined
        }
        onClick={() => {
          setCurrent(id);
          if (mobile) setOpen(false);
        }}
      >
        {label}
      </Link>
    ));
  const contactLink = (mobile = false) => (
    <Link aria-current={location.pathname === "/" && current === "contact" ? "location" : undefined} className={mobile ? undefined : "button button--small header-cta"} to={{ pathname: "/", hash: "#contact" }} onClick={() => { setCurrent("contact"); if (mobile) setOpen(false); }}>문의하기</Link>
  );
  return (
    <>
      <header
        className={`site-header ${scrolled || location.pathname !== "/" ? "site-header--light" : ""}`}
      >
        <Link className="brand" to="/" aria-label="CONWEB 홈">
          <BrandLogo />
        </Link>
        <nav className="desktop-nav" aria-label="주요 메뉴">
          {navLinks()}
          {contactLink()}
        </nav>
        <button
          ref={trigger}
          className="menu-trigger"
          type="button"
          aria-label="메뉴 열기"
          aria-expanded={open}
          aria-controls={open ? "mobile-menu" : undefined}
          onClick={() => setOpen(true)}
        >
          <span />
          <span />
        </button>
      </header>
      {open && (
        <div
          className="mobile-menu"
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="전체 메뉴"
          ref={dialog}
        >
          <div className="mobile-menu__top">
            <span className="brand">
              <BrandLogo />
            </span>
            <button
              className="menu-close"
              type="button"
              aria-label="메뉴 닫기"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
          </div>
          <nav aria-label="모바일 메뉴">{navLinks(true)}{contactLink(true)}</nav>
          <p>{siteCopy.footer.tagline}</p>
        </div>
      )}
    </>
  );
}
