import { Link } from "react-router-dom";
import { steps } from "../../content/site";

export function About() {
  const rows = [
    ["진단", "현재의 상황과 흩어진 과제를 살펴 핵심을 정리합니다."],
    ["설계", "목표와 선택지를 검토해 실행할 수 있는 방향을 만듭니다."],
    ["실행", "실행 과정과 점검 기준을 함께 살펴 다음 단계를 준비합니다."],
  ];
  return (
    <section id="about" className="section about">
      <div className="container about__grid">
        <div>
          <p className="eyebrow">About CONWEB</p>
          <h2 tabIndex={-1}>
            방향을 정리하고,
            <br /> 실행을 설계합니다.
          </h2>
          <p className="section-intro">
            복잡한 고민을 하나씩 살펴보고, 지금 필요한 선택과 실행으로
            연결합니다. 이 소개는 데모를 위한 예시입니다.
          </p>
        </div>
        <div className="about__rows">
          {rows.map(([title, description], i) => (
            <div className="about__row" key={title}>
              <span className="number">0{i + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Process() {
  return (
    <section id="process" className="section process">
      <div className="container">
        <p className="eyebrow">Our process</p>
        <h2 tabIndex={-1}>
          함께 살펴보고,
          <br />한 걸음씩 실행합니다.
        </h2>
        <p className="process__intro">
          고민을 나누는 것부터 실행을 점검하는 과정까지, 각 단계의 결과를
          정리합니다.
        </p>
        <ol className="process__list">
          {steps.map((step, i) => (
            <li key={step.title}>
              <span className="number">0{i + 1}</span>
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
