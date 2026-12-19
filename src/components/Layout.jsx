import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { ArrowLeft as ArrowLeftIcon } from "lucide-react";
import { CompareTray } from "./CompareTray.jsx";
import { LanguageSwitch } from "./LanguageSwitch.jsx";
import { UnsavedToast } from "./UnsavedToast.jsx";
import { WakeLockToggle } from "./WakeLockToggle.jsx";
import { CompareProvider } from "../context/CompareContext.jsx";
import { NotebookProvider, useNotebook } from "../context/NotebookContext.jsx";
import { WakeLockProvider } from "../context/WakeLockContext.jsx";
import { useLang } from "../i18n/LanguageContext.jsx";

function NotebookNavLink() {
  let { t: e } = useLang(),
    { notebook } = useNotebook(),
    n = Object.keys(notebook.saved).length;
  return (
    <NavLink to="/so-tay">
      {e("nav.notebook")}
      {n > 0 && (
        <span
          className="nav-count"
          aria-label={e("nb.count", {
            n,
          })}
        >
          {n}
        </span>
      )}
    </NavLink>
  );
}
function BackBar() {
  let { t: e } = useLang(),
    t = useNavigate(),
    { pathname } = useLocation();
  if (pathname === "/") return null;
  let r = () => {
      (window.history.state?.idx ?? 0) > 0 ? t(-1) : t("/");
    },
    i = /^\/mon\/[^/]+$/.test(pathname);
  return (
    <div className="page-toolbar">
      <div className="container page-toolbar-inner">
        <button type="button" className="btn small ghost back-btn" onClick={r}>
          <ArrowLeftIcon size={18} aria-hidden /> {e("common.back")}
        </button>
        {i && <WakeLockToggle compact />}
      </div>
    </div>
  );
}
export function AppProviders() {
  return (
    <NotebookProvider>
      <CompareProvider>
        <WakeLockProvider>
          <Layout />
        </WakeLockProvider>
      </CompareProvider>
    </NotebookProvider>
  );
}
function Layout() {
  let { t } = useLang();
  return (
    <div className="app">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand" aria-label={t("app.name")}>
            <img src="./favicon.svg" alt="" width={32} height={32} />
            <span>{t("app.name")}</span>
          </Link>
          <nav className="main-nav">
            <NavLink to="/" end>
              {t("nav.home")}
            </NavLink>
            <NavLink to="/tim-kiem">{t("nav.search")}</NavLink>
            <NotebookNavLink />
          </nav>
          <LanguageSwitch />
        </div>
      </header>
      <BackBar />
      <main className="container main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container">
          <p>{t("footer.about")}</p>
          <p>{t("footer.weather")}</p>
        </div>
      </footer>
      <CompareTray />
      <UnsavedToast />
    </div>
  );
}
