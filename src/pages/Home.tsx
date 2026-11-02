import { useEffect } from "react";
import { Link } from "react-router-dom";
import ContactDemo from "../features/contact/ContactDemo";
import { FloatingInquiry } from "../features/home/FloatingInquiry";
import { About, Process } from "../features/home/HomeSections";
import { Programs } from "../features/home/Programs";
import { siteCopy } from "../content/site";
import { Reviews } from "../features/home/Reviews";
import "../features/home/home.css";

const REVEAL_EASING = "cubic-bezier(.16,1,.3,1)";

export function Home() {
  useEffect(() => {
    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const animations: Animation[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const element = entry.target as HTMLElement;
          if (typeof element.animate === "function")
            animations.push(
              element.animate(
                [
                  {
                    opacity: 0,
                    transform: element.classList.contains("reveal-image")
                      ? "translateY(16px) scale(.98)"
                      : "translateY(16px)",
                  },
                  { opacity: 1, transform: "translateY(0) scale(1)" },
                ],
                { duration: 700, easing: REVEAL_EASING },
              ),
            );
          element
            .querySelectorAll<HTMLElement>(".diagram-line")
            .forEach((line) => {
              if (typeof line.animate === "function")
                animations.push(
                  line.animate(
                    [
                      { opacity: 0, transform: "scale(.4)" },
                      { opacity: 1, transform: "scale(1)" },
                    ],
                    { duration: 650, easing: REVEAL_EASING },
                  ),
                );
            });
          element
            .querySelectorAll<HTMLElement>(
              ".blueprint li, .location-framework li, .process__list li",
            )
            .forEach((node, index) => {
              if (typeof node.animate === "function")
                animations.push(
                  node.animate(
                    [
                      { opacity: 0, transform: "translateY(10px)" },
                      { opacity: 1, transform: "translateY(0)" },
                    ],
                    { duration: 500, delay: index * 75, easing: REVEAL_EASING, fill: "backwards" },
                  ),
                );
            });
          observer.unobserve(element);
        });
      },
      { threshold: 0.05 },
    );
    document
      .querySelectorAll(".reveal-image, .reveal-visual")
      .forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      animations.forEach((animation) => animation.cancel());
    };
  }, []);
  return (
    <main id="main-content">
      <section className="hero" id="top">
        <picture className="hero__image">
          <source media="(max-width: 767px)" srcSet="/media/hero-mobile.webp" />
          <img
            src="/media/hero-desktop.webp"
            width="1920"
            height="1080"
            alt=""
            fetchPriority="high"
          />
        </picture>
        <div className="container hero__content">
          <p className="eyebrow">{siteCopy.hero.eyebrow}</p>
          <h1 tabIndex={-1}>
            {siteCopy.hero.titleLines[0]}
            <br />
            {siteCopy.hero.titleLines[1]}
          </h1>
          <p>
            {siteCopy.hero.descriptionLines[0]}
            <br />
            {siteCopy.hero.descriptionLines[1]}
          </p>
          <div className="hero__actions">
            <Link className="button button--light" to="/#contact">
              {siteCopy.hero.primaryLabel}{" "}
              <span className="button__arrow" aria-hidden="true">
                ↗
              </span>
            </Link>
            <Link className="hero__secondary" to="/#programs">
              {siteCopy.hero.secondaryLabel} <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <p className="hero__notice">{siteCopy.hero.demoLabel}</p>
          <a className="hero__scroll" href="#about">
            Scroll to explore <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>
      <About />
      <Programs />
      <Process />
      <Reviews />
      <ContactDemo />
      <FloatingInquiry />
    </main>
  );
}
