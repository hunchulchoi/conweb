import { siteCopy } from "../content/site";
import { Link } from "react-router-dom";
import { BrandLogo } from "./BrandLogo";
export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div>
          <p className="brand">
            <BrandLogo />
          </p>
          <p>{siteCopy.footer.tagline}</p>
        </div>
        <div>
          <p>{siteCopy.footer.demoLabel}</p>
          <nav aria-label="섹션">
            <Link to="/#about">소개</Link><Link to="/#programs">프로그램</Link><Link to="/#process">진행 과정</Link><Link to="/#reviews">후기</Link><Link to="/#contact">문의하기</Link>
          </nav>
          <nav aria-label="정책">
            <Link to="/privacy">개인정보처리방침</Link>
            <Link to="/terms">이용약관</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
