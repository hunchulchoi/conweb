import { useEffect } from "react";
import { Link } from "react-router-dom";
import ContactDemo from "../features/contact/ContactDemo";
import { FloatingInquiry } from "../features/home/FloatingInquiry";
import { About, Process } from "../features/home/HomeSections";
import { Programs } from "../features/home/Programs";
import { Reviews } from "../features/home/Reviews";
import "../features/home/home.css";

export function Home() {
  useEffect(() => {
    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const element = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            element.classList.remove("reveal-pending");
            element.classList.add("revealed");
            observer.unobserve(element);
          } else element.classList.add("reveal-pending");
        });
      },
      { threshold: 0.05 },
    );
    document
      .querySelectorAll(".about, .programs, .process, .reviews")
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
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
          <p className="eyebrow">Clarity for the next step</p>
          <h1 tabIndex={-1}>
            복잡한 경영 과제에,
            <br /> 실행할 수 있는 해답을.
          </h1>
          <p>
            현황을 살피고 방향을 정리해 실행으로 이어갑니다.
            <br />
            지금 필요한 다음 단계를 함께 생각해 보세요.
          </p>
          <div className="hero__actions">
            <Link className="button button--light" to="/#contact">
              상담 폼 체험하기{" "}
              <span className="button__arrow" aria-hidden="true">
                ↗
              </span>
            </Link>
            <Link className="hero__secondary" to="/#programs">
              프로그램 살펴보기 <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <p className="hero__notice">프론트엔드 MVP · 예시 콘텐츠</p>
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
