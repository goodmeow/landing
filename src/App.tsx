import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";

import IndexPage from "@/pages/index";
import NotFoundPage from "@/pages/not-found";
import PrivacyPage from "@/pages/privacy";
import StreamPage from "@/pages/stream";

function ScrollToTop() {
  const { hash, pathname } = useLocation();

  useEffect(() => {
    if (hash || typeof window === "undefined") {
      return;
    }

    if (typeof window.scrollTo === "function") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [hash, pathname]);

  return null;
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<IndexPage />} path="/" />
        <Route element={<Navigate replace to="/" />} path="/index.html" />
        <Route element={<StreamPage />} path="/stream" />
        <Route
          element={<Navigate replace to="/stream" />}
          path="/stream.html"
        />
        <Route element={<PrivacyPage />} path="/privacy" />
        <Route
          element={<Navigate replace to="/privacy" />}
          path="/privacy.html"
        />
        <Route element={<NotFoundPage />} path="*" />
      </Routes>
    </>
  );
}

export default App;
