import { Link } from "react-router-dom";
import { consultantProfile as profile } from "../../content/expertise";

export function ConsultantProfile() {
  return (
    <section className="section consultant" aria-labelledby="consultant-title">
      <div className="container consultant__grid">
        <figure className="consultant__photo">
          <img src="/media/consultant-suit-tablet.webp" width="1200" height="1800" loading="lazy" alt="베이지색 정장을 입고 태블릿을 든 여성" />
          <figcaption>스톡 이미지 · 예시 프로필과 무관</figcaption>
        </figure>
        <div className="consultant__content">
          <p className="eyebrow">Consultant profile</p>
          <p className="consultant__notice">가상 인물 · 예시 프로필</p>
          <h2 id="consultant-title">{profile.name}</h2>
          <p className="consultant__role">{profile.role}</p>
          <p className="consultant__philosophy">{profile.philosophy}</p>
          <h3>활동 내용 예시</h3>
          <ul className="consultant__career">{profile.career.map((item) => <li key={item}>{item}</li>)}</ul>
          <ul className="consultant__tags" aria-label="전문 분야 예시">{profile.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
          <Link className="text-link" to="/#contact">상담 폼 체험하기 <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
    </section>
  );
}
