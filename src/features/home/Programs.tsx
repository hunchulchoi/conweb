import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { programs, siteCopy } from "../../content/site";
import type { Program } from "../../content/site";
import { useContactDraft } from "../contact/ContactDraft";
import { DiagramIcon } from "./DiagramIcon";
import "./infographic-icons.css";

const locationIcons = ["route", "streets", "stethoscope", "clipboard-check"] as const;

function ProgramDetail({ program }: { program: Program }) {
  const { updateField } = useContactDraft();
  return (
    <div className="program-detail" key={program.id}>
      <figure className="program-detail__photo">
        <img
          src={program.imageSrc}
          alt={program.imageAlt}
          width="1200"
          height="900"
          loading="lazy"
        />
        <figcaption>{program.imageCaption}</figcaption>
      </figure>
      <p className="eyebrow">For your next step</p>
      <h3>{program.title}</h3>
      <p className="program-detail__summary">{program.summary}</p>
      <dl>
        <div>
          <dt>이런 원장님께</dt>
          <dd>{program.audience}</dd>
        </div>
        <div>
          <dt>이런 고민을</dt>
          <dd>{program.challenge}</dd>
        </div>
        <div>
          <dt>함께하는 내용</dt>
          <dd>
            <ul>
              {program.offerings.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </dd>
        </div>
        <div>
          <dt>결과물 예시</dt>
          <dd>{program.deliverables.join(" · ")}</dd>
        </div>
      </dl>
      <Link
        className="button"
        to="/#contact"
        onClick={() => updateField("programId", program.id)}
      >
        이 프로그램으로 문의하기{" "}
        <span className="button__arrow" aria-hidden="true">
          ↗
        </span>
      </Link>
    </div>
  );
}
export function Programs({ items = programs }: { items?: Program[] }) {
  const [selected, setSelected] = useState<string | null>(items[0]?.id ?? null);
  const [mobile, setMobile] = useState(() => window.innerWidth < 768);
  useEffect(() => {
    const resize = () => {
      const nextMobile = window.innerWidth < 768;
      setMobile(nextMobile);
      if (!nextMobile)
        setSelected((current) => current ?? items[0]?.id ?? null);
    };
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [items]);
  return (
    <section id="programs" className="section programs">
      <div className="container">
        <div className="section-top">
          <div>
            <p className="eyebrow">{siteCopy.programs.eyebrow}</p>
            <h2 tabIndex={-1}>
              {siteCopy.programs.titleLines[0]}
              <br />
              {siteCopy.programs.titleLines[1]}
            </h2>
          </div>
          <p>{siteCopy.programs.description}</p>
        </div>
        {items.length ? (
          <div
            className="program-layout"
            style={{ "--program-count": items.length } as React.CSSProperties}
          >
            {items.map((program, i) => (
              <div className="program-item" key={program.id}>
                <button
                  type="button"
                  className={`program-choice ${selected === program.id ? "is-selected" : ""}`}
                  aria-expanded={selected === program.id}
                  aria-controls={`program-${program.id}`}
                  onClick={() =>
                    setSelected(
                      selected === program.id && mobile ? null : program.id,
                    )
                  }
                >
                  <span className="number">0{i + 1}</span>
                  <span>
                    <strong>{program.title}</strong>
                    <small>{program.audience}</small>
                  </span>
                  <span aria-hidden="true">↗</span>
                </button>
                <div
                  className="program-panel"
                  id={`program-${program.id}`}
                  hidden={selected !== program.id}
                >
                  <ProgramDetail program={program} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>프로그램 소개를 준비하고 있습니다.</p>
            <Link to="/#contact" className="text-link">
              상담 폼 체험하기 <span aria-hidden="true">↗</span>
            </Link>
          </div>
        )}
        <figure className="location-framework reveal-visual">
          <figcaption>
            <p className="eyebrow">Location framework</p>
            <h3>같은 기준으로 살펴보는 입지</h3>
            <p>실제 분석 결과가 아닌 입지 검토 프레임 예시입니다.</p>
          </figcaption>
          <div className="location-framework__diagram">
            <ol>
              {[
                ["접근성", "이동과 방문의 편의"],
                ["주변환경", "생활권과 주변 시설"],
                ["진료과 적합성", "진료 특성과 지역의 관계"],
                ["운영조건", "공간과 운영의 현실적 조건"],
              ].map(([title, text], i) => (
                <li key={title}>
                  <div className="location-framework__item-heading">
                    <span className="number">0{i + 1}</span>
                    <DiagramIcon name={locationIcons[i]} />
                  </div>
                  <strong>{title}</strong>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
            <div className="location-framework__result">
              <span className="diagram-line" aria-hidden="true" />
              <span>COMPARISON</span>
              <strong>입지 비교표</strong>
            </div>
          </div>
        </figure>
      </div>
    </section>
  );
}
