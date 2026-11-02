import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { programs } from "../../content/site";
import type { Program } from "../../content/site";
import { useContactDraft } from "../contact/ContactDraft";

function ProgramDetail({ program }: { program: Program }) {
  const { updateField } = useContactDraft();
  return (
    <div className="program-detail">
      <p className="eyebrow">For your next step</p>
      <h3>{program.title}</h3>
      <p className="program-detail__summary">{program.summary}</p>
      <dl>
        <div>
          <dt>이런 팀에게</dt>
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
            <p className="eyebrow">Programs</p>
            <h2 tabIndex={-1}>
              필요한 지점에서
              <br />
              시작합니다.
            </h2>
          </div>
          <p>
            지금의 상황에 맞는 프로그램을 선택해 보세요.
            <br />각 프로그램의 내용과 결과물은 예시입니다.
          </p>
        </div>
        {items.length ? (
          <div className="program-layout">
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
              상담 폼 체험하기{" "}
              <span aria-hidden="true">
                ↗
              </span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
