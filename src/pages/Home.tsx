import ContactDemo from "../features/contact/ContactDemo";

export function Home() {
  return (
    <main id="main-content">
      <section className="hero" id="top">
        <div className="container hero__content">
          <p className="eyebrow">Foundation</p>
          <h1>
            생각을 실행으로,
            <br />
            변화의 다음을 함께.
          </h1>
          <p>
            더 나은 방향을 찾고 실행으로 이어가는 여정.
            <br />
            CONWEB의 데모 사이트를 준비하고 있습니다.
          </p>
          <a className="button button--light" href="#about">
            자세히 보기 <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>
      <section className="placeholder section" id="about">
        <div className="container">
          <p className="eyebrow">Foundation</p>
          <h2>사이트의 기반을 준비했습니다.</h2>
          <p>
            소개와 프로그램, 진행 과정, 후기, 문의 영역은 다음 단계에서
            완성됩니다.
          </p>
          <div className="placeholder-anchors" role="group" aria-label="준비 중인 영역">
            <span id="programs">프로그램 준비 중</span>
            <span id="process">진행 과정 준비 중</span>
            <span id="reviews">후기 준비 중</span>
            <span>문의 준비 중</span>
          </div>
        </div>
      </section>
      <ContactDemo />
    </main>
  );
}
