import { useTranslation } from "react-i18next";
import { Link, Outlet } from "react-router-dom";

import { LEGAL_KEYS } from "../legal/content";

import { type Language, setLanguage } from "../i18n";
import Logo from "./Logo";

const LANGUAGES: Language[] = ["es", "en"];

// Marco de las pantallas sin sesión: marca, selector de idioma visible y contenido centrado.
export default function AuthLayout({ wide = false }: { wide?: boolean }) {
  const { t, i18n } = useTranslation();

  return (
    <div className="auth-page">
      <header className="auth-header">
        <Link to="/bienvenida" className="side-logo">
          <Logo size={30} className="logo" />
          <span className="wordmark">CompaBook</span>
        </Link>
        <div>
          <label className="visually-hidden" htmlFor="interface-language">
            {t("auth.interfaceLanguage")}
          </label>
          <select
            id="interface-language"
            className="select select-small"
            value={i18n.language}
            onChange={(event) => setLanguage(event.target.value as Language)}
          >
            {LANGUAGES.map((language) => (
              <option key={language} value={language}>
                {t(`languages.${language}`)}
              </option>
            ))}
          </select>
        </div>
      </header>
      <main className={wide ? "auth-main auth-main-wide" : "auth-main"}>
        <Outlet />
      </main>
      {/* En las páginas legales ya están sus pestañas: el pie sobra. */}
      {wide ? null : (
        <footer className="legal-footer">
          <nav aria-label={t("legal.label")}>
            {LEGAL_KEYS.map((key) => (
              <Link key={key} to={`/legal/${key}`}>
                {t(`legal.${key}`)}
              </Link>
            ))}
          </nav>
        </footer>
      )}
    </div>
  );
}
