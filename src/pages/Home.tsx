import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import ContactDemo from "../features/contact/ContactDemo";
import { FloatingInquiry } from "../features/home/FloatingInquiry";
import { About, Process } from "../features/home/HomeSections";
import { Programs } from "../features/home/Programs";
import { siteCopy } from "../content/site";
import { Reviews } from "../features/home/Reviews";
import { setupScrollMotion } from "../features/home/scrollMotion";
import { TrustMetrics } from "../features/home/TrustMetrics";
import { ConsultantProfile } from "../features/home/ConsultantProfile";
import "../features/home/home.css";
import "../features/home/expertise.css";

export function Home() {
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (mainRef.current) return setupScrollMotion(mainRef.current);
  }, []);
  return (
    <main id="main-content" ref={mainRef}>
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
      <TrustMetrics />
      <About />
      <ConsultantProfile />
      <Programs />
      <Process />
      <Reviews />
      <ContactDemo />
      <FloatingInquiry />
    </main>
  );
}
