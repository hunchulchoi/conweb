import { useEffect } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import { siteCopy } from "./content/site";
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
      const target = document.getElementById(id);
      const heading = target?.querySelector<HTMLElement>("h1, h2");
      if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
      target?.scrollIntoView();
    } else window.scrollTo(0, 0);
  }, [pathname, hash, key]);
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as Element).closest<HTMLAnchorElement>("a[href^=\"#\"]");
      if (!anchor || anchor.hash === "#main-content") return;
      const target = document.getElementById(anchor.hash.slice(1));
      if (!target) return;
      const heading = target.querySelector<HTMLElement>("h1, h2");
      if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
export function App() {
  useEffect(() => {
    document.title = siteCopy.metadata.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", siteCopy.metadata.description);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", siteCopy.metadata.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", siteCopy.metadata.description);
  }, []);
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
