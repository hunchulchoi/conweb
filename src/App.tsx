import { useEffect } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { Home } from "./pages/Home";
import { Policy } from "./pages/Policy";
import { ContactDraftProvider } from "./features/contact/ContactDraft";

function ScrollToLocation() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (hash) {
      let id = hash.slice(1);
      try { id = decodeURIComponent(id); } catch { /* Keep malformed hashes harmless. */ }
      document.getElementById(id)?.scrollIntoView();
    } else window.scrollTo(0, 0);
  }, [pathname, hash, key]);
  return null;
}
export function App() {
  return (
    <ContactDraftProvider>
      <a className="skip-link" href="#main-content">
        본문 바로가기
      </a>
      <ScrollToLocation />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/privacy" element={<Policy kind="privacy" />} />
        <Route path="/terms" element={<Policy kind="terms" />} />
        <Route
          path="*"
          element={
            <main id="main-content" className="policy section">
              <div className="container">
                <h1>페이지를 찾을 수 없습니다.</h1>
                <Link to="/">홈으로</Link>
              </div>
            </main>
          }
        />
      </Routes>
      <Footer />
    </ContactDraftProvider>
  );
}
export default App;
