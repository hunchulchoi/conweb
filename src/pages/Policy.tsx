import { Link } from "react-router-dom";
export function Policy({ kind }: { kind: "privacy" | "terms" }) {
  const privacy = kind === "privacy";
  return (
    <main id="main-content" className="policy section">
      <div className="container policy__content">
        <p className="eyebrow">Policy draft</p>
        <h1>{privacy ? "개인정보처리방침 초안" : "이용약관 초안"}</h1>
        <p>이 문서는 데모를 위한 초안이며 최종 법률 문서가 아닙니다.</p>
        <h2>{privacy ? "데모와 개인정보" : "데모 이용 안내"}</h2>
        <p>
          {privacy ? "이 데모는 문의 내용을 전송하거나 저장하지 않습니다. 실제 서비스 운영 전 관련 내용과 정책을 검토하고 확정해야 합니다." : "이 사이트는 화면과 기능을 체험하기 위한 데모입니다. 콘텐츠의 이용 범위와 권리는 실제 서비스 운영 전에 확인하고 확정해야 합니다."}
        </p>
        <Link className="button policy__return" to="/#contact">메인 복귀</Link>
      </div>
    </main>
  );
}
