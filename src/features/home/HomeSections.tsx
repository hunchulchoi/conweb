import { Link } from "react-router-dom";
import { siteCopy, steps } from "../../content/site";
import { DiagramIcon } from "./DiagramIcon";
import "./infographic-icons.css";

const areas = [
  ["입지", "진료과와 주변 환경을 함께 살핍니다."],
  ["공간", "진료 동선과 공간 구성을 계획합니다."],
  ["장비", "진료에 필요한 장비를 검토합니다."],
  ["인력", "역할과 업무 흐름을 정리합니다."],
  ["운영", "개원 이후 운영 기준을 준비합니다."],
];
const areaIcons = ["map-point", "buildings-2", "medical-kit", "users-group-rounded", "settings"] as const;
const processIcons = ["chat-round-dots", "map-point", "clipboard-text", "settings"] as const;

export function About() {
  const copy = siteCopy.about;
  return (
    <section id="about" className="section about">
      <div className="container">
        <div className="about__grid">
          <div>
            <p className="eyebrow">{copy.eyebrow}</p>
            <h2 tabIndex={-1}>
              {copy.titleLines[0]}
              <br />
              {copy.titleLines[1]}
            </h2>
            <p className="section-intro">{copy.description}</p>
            <div className="about__rows">
              {copy.rows.map((row, i) => (
                <div className="about__row" key={row.title}>
                  <span className="number">0{i + 1}</span>
                  <div>
                    <h3>{row.title}</h3>
                    <p>{row.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <figure className="about__photo reveal-image">
            <img
              src={copy.imageSrc}
              alt={copy.imageAlt}
              width="1200"
              height="900"
              loading="lazy"
            />
            <figcaption>{copy.imageCaption}</figcaption>
          </figure>
        </div>
        <figure className="blueprint reveal-visual">
          <figcaption>
            <span className="eyebrow">Opening blueprint</span>
            <h3>개원을 이루는 다섯 가지 선택</h3>
            <p>각 준비 항목을 하나의 계획으로 연결합니다.</p>
          </figcaption>
          <div className="blueprint__body">
            <div className="blueprint__center">
              <span>THE PLAN</span>
              <strong>개원 계획</strong>
              <span className="diagram-line" aria-hidden="true" />
            </div>
            <ol>
              {areas.map(([title, description], i) => (
                <li key={title}>
                  <span className="number">0{i + 1}</span>
                  <DiagramIcon name={areaIcons[i]} />
                  <div>
                    <strong>{title}</strong>
                    <p>{description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </figure>
      </div>
    </section>
  );
}
export function Process() {
  const copy = siteCopy.process;
  return (
    <section id="process" className="section process">
      <div className="container">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h2 tabIndex={-1}>
          {copy.titleLines[0]}
          <br />
          {copy.titleLines[1]}
        </h2>
        <p className="process__intro">{copy.description}</p>
        <ol className="process__list reveal-visual">
          {steps.map((step, i) => (
            <li key={step.title}>
              <div className="process__marker">
                <span>0{i + 1}</span>
              </div>
              <p className="process__phase">PHASE 0{i + 1}</p>
              <DiagramIcon name={processIcons[i]} />
              <h3>{step.title}</h3>
              <p>{step.description}</p>
              <p className="process__output">
                결과물 예시
                <br />
                <strong>{step.deliverable}</strong>
              </p>
            </li>
          ))}
        </ol>
        <Link to="/#contact" className="button button--light">
          상담 폼 체험하기{" "}
          <span className="button__arrow" aria-hidden="true">
            ↗
          </span>
        </Link>
      </div>
    </section>
  );
}
