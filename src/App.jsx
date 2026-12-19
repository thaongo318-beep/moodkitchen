import { Suspense, lazy, useEffect } from "react";
import { HashRouter, Route, Routes, useLocation } from "react-router";
import { AppProviders } from "./components/Layout.jsx";
import { LanguageProvider } from "./i18n/LanguageContext.jsx";
import { ColorMoodPage } from "./pages/ColorMoodPage.jsx";
import { ComparePage } from "./pages/ComparePage.jsx";
import { CookPage } from "./pages/CookPage.jsx";
import { HomePage } from "./pages/HomePage.jsx";
import { NotFoundPage } from "./pages/NotFoundPage.jsx";
import { NotebookPage } from "./pages/NotebookPage.jsx";
import { RecipePage } from "./pages/RecipePage.jsx";
import { SearchPage } from "./pages/SearchPage.jsx";
import { SuggestPage } from "./pages/SuggestPage.jsx";

// Trang chỉnh sửa chỉ có khi chạy `npm run dev` trên máy chủ website (không có trên mạng)
const EditorPage = import.meta.env.DEV
  ? lazy(() => import("./dev/EditorPage.jsx"))
  : null;

function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppProviders />}>
        <Route index element={<HomePage />} />
        <Route path="goi-y" element={<SuggestPage />} />
        <Route path="tim-kiem" element={<SearchPage />} />
        <Route path="so-tay" element={<NotebookPage />} />
        <Route path="mau-sac" element={<ColorMoodPage />} />
        <Route path="so-sanh" element={<ComparePage />} />
        <Route path="mon/:id" element={<RecipePage />} />
        <Route path="mon/:id/nau" element={<CookPage />} />
        {EditorPage && (
          <Route
            path="chinh-sua"
            element={
              <Suspense fallback={null}>
                <EditorPage />
              </Suspense>
            }
          />
        )}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
function ScrollToTop() {
  let { pathname } = useLocation();
  return (
    useEffect(() => {
      window.scrollTo(0, 0);
    }, [pathname]),
    null
  );
}
export function App() {
  return (
    <LanguageProvider>
      <HashRouter>
        <ScrollToTop />
        <AppRoutes />
      </HashRouter>
    </LanguageProvider>
  );
}
